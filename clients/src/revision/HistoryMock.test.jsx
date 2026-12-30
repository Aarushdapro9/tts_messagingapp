import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import HistoryMock from './HistoryMock';
import { historyMockPapers } from './historyMockBank.mjs';
import { markStudyHistoryAnswer } from '../apis/study';
jest.mock('../apis/study',()=>({markStudyHistoryAnswer:jest.fn()}));

test('papers have complete original guidance and correct total marks',()=>{
 for(const paper of Object.values(historyMockPapers)) {
   expect(paper.questions.reduce((sum,item)=>sum+item.marks,0)).toBe(paper.marks);
   for(const item of paper.questions) expect(item.ao && item.evidence && item.model && item.guidance && item.mistakes && item.improve).toBeTruthy();
 }
 expect(historyMockPapers.depth.minutes).toBe(90);
 expect(historyMockPapers.russia.minutes).toBe(45);
});
test('restores answers, submits and self-marks without automatic grading',()=>{
 render(<HistoryMock initialSession={{paper:'russia',startedAt:Date.now(),index:0,revision:0,answers:{'russia-6':'My draft'},flags:{},marks:{},submitted:false}} />);
 expect(screen.getByLabelText('Written answer')).toHaveValue('My draft');
 fireEvent.click(screen.getByRole('button',{name:'Submit'}));
 fireEvent.click(screen.getByRole('button',{name:'Confirm submission'}));
 expect(screen.getByText(/Model answer:/)).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText('Your self-assessed mark'),{target:{value:'4'}});
 expect(screen.getByText(/1 of 3 self-marked/)).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:/Start Germany/}));
 expect(screen.getByText('Archive this saved mock and start a new paper?')).toBeInTheDocument();
});
test('shows archived answers without editing them',()=>{
 const prior={paper:'depth',startedAt:Date.now()-10000,index:0,revision:1,answers:{'depth-g6':'Earlier answer'},flags:{},marks:{},submitted:true};
 render(<HistoryMock archive={[prior]} initialSession={{paper:'russia',startedAt:Date.now(),index:0,revision:2,answers:{},flags:{},marks:{},submitted:false}} />);
 expect(screen.getByLabelText('Previous History mock attempts')).toBeInTheDocument();
 expect(screen.getByText('Earlier answer')).toBeInTheDocument();
});

test('requires explicit consent before sending a submitted answer for AI feedback',async()=>{
 markStudyHistoryAnswer.mockResolvedValue({provider:'groq',feedback:{mark:3,level:1,explanation:'Some relevant knowledge.',strengths:['Relevant'],improvements:['Explain further'],factualInaccuracies:[],annotations:[],nextActivity:'Review the topic.'}});
 render(<HistoryMock initialSession={{paper:'russia',startedAt:Date.now(),index:0,revision:0,answers:{'russia-6':'My response'},flags:{},marks:{},submitted:true}} />);
 const button=screen.getByRole('button',{name:'Request AI feedback'});
 expect(button).toBeDisabled();
 fireEvent.click(screen.getByLabelText(/I agree to processing/));
 fireEvent.click(button);
 expect(await screen.findByText(/AI estimate: 3/)).toBeInTheDocument();
 expect(markStudyHistoryAnswer).toHaveBeenCalledWith({questionId:'russia-6',answer:'My response',consent:true});
});
