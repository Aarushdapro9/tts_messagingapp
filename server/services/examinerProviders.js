// Only fixed provider hosts and configured model IDs are accepted. Credentials
// are read server-side; neither client input nor model output can select a URL.
const models={cloudflare:'@cf/meta/llama-3.3-70b-instruct-fp8-fast',groq:'openai/gpt-oss-20b'};
export function configuredExaminerProviders(env=process.env, fetcher=fetch) {
  const result={};
  if (/^[a-f0-9]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID || '') && env.CLOUDFLARE_AI_TOKEN)
    result.cloudflare=createProvider('cloudflare',`https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`,env.CLOUDFLARE_AI_TOKEN,fetcher);
  if (env.GROQ_API_KEY)
    result.groq=createProvider('groq','https://api.groq.com/openai/v1/chat/completions',env.GROQ_API_KEY,fetcher);
  return result;
}
function createProvider(name,url,key,fetcher) {
 return async(input)=>{
  const response=await fetcher(url,{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},signal:AbortSignal.timeout(25000),body:JSON.stringify({
    model:models[name],max_tokens:1800,temperature:0.1,response_format:{type:'json_object'},
    messages:[{role:'system',content:input.instruction+' Return valid JSON matching the supplied responseContract. Use only exact excerpts from the answer for annotations.'},{role:'user',content:JSON.stringify({...input,instruction:undefined})}],
  })});
  if(!response.ok){const error=new Error(`${name} is unavailable.`);error.status=response.status;throw error;}
  const data=await response.json();
  const content=data?.choices?.[0]?.message?.content;
  if(typeof content!=='string' || content.length>50000)throw new Error('Invalid provider response.');
  try{return JSON.parse(content);}catch{throw new Error('Invalid provider response.');}
 };
}

export async function runExaminerWithFallback({providers,questionId,answer,consent,reserve,estimate,order=['cloudflare','groq']}) {
 if(consent!==true)throw new Error('Consent is required before third-party processing.');
 const available=order.filter((name)=>['cloudflare','groq'].includes(name) && providers[name]);
 if(!available.length)throw new Error('No examiner provider is configured.');
 for(let i=0;i<available.length;i++){
  const name=available[i];
  try{
   await reserve(name);
   const feedback=await estimate({questionId,answer,consent,provider:providers[name],enabled:true});
   return {provider:name,feedback};
  }catch(error){
   // Only retry temporary transport/capacity failures. Validation or consent
   // failures never silently send data to another provider.
   const temporary=error.status===429 || error.status>=500 || error.name==='TimeoutError' || error.name==='AbortError' || error.name==='TypeError';
   if(!temporary || i===available.length-1)throw error;
  }
 }
 throw new Error('Automatic marking is unavailable.');
}
