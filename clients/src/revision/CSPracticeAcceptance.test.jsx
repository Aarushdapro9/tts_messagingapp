import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CSProcessExam from './CSProcessExam';
import CSImportedCalculation from './CSImportedCalculation';
import { getCsExam, saveCsExam } from '../apis/study';
jest.mock('../apis/study', () => ({ getCsExam: jest.fn(), saveCsExam: jest.fn() }));
test('exam requires an answer before showing marking points and saves drafts', async () => {
 getCsExam.mockResolvedValue({ revision:0, active:null, history:[] });
 saveCsExam.mockImplementation(async (session,revision)=>({ revision:revision+1, active:session.status==='active'?session:null, history:session.status==='complete'?[session]:[] }));
 render(<CSProcessExam />);
 const start=screen.getByRole('button',{name:'Start 10-minute practice'});
 await waitFor(()=>expect(start).toBeEnabled());
 fireEvent.click(start);
 await screen.findByText(/remaining/);
 expect(screen.getByRole('button',{name:'Reveal suggested answer'})).toBeDisabled();
 fireEvent.change(screen.getByLabelText('Your response'),{target:{value:'My answer'}});
 fireEvent.click(screen.getByRole('button',{name:'Reveal suggested answer'}));
 fireEvent.click(screen.getByRole('button',{name:'Submit practice'}));
 await waitFor(()=>expect(saveCsExam).toHaveBeenCalledWith(expect.objectContaining({status:'complete'}), expect.any(Number)));
 expect(await screen.findByText('Previous practice')).toBeTruthy();
});
test('incorrect imported answer is recorded for review', async () => {
 const save=jest.fn().mockResolvedValue(true);
 render(<CSImportedCalculation card={{front:'Convert denary 37 into 8-bit unsigned binary.'}} onReview={save} />);
 fireEvent.change(screen.getByLabelText('Calculated answer'),{target:{value:'00000000'}});
 fireEvent.click(screen.getByRole('button',{name:'Check final answer'}));
 await waitFor(()=>expect(save).toHaveBeenCalledWith('again'));
 await waitFor(()=>expect(screen.getByRole('button',{name:'Check final answer'})).not.toBeDisabled());
 expect(screen.getByRole('status').textContent).toMatch(/Not quite/);
});
test('restores a saved draft and deadline from the account', async () => {
 const id='exam_practice-a-school-portal-is-opened-by-typing-its-domain-name-explain-how-the-webpage-arrives-at-the-browser';
 getCsExam.mockResolvedValue({revision:2,history:[],active:{id:'resume-test',status:'active',questionIds:[id],startedAt:Date.now()-10000,deadline:Date.now()+300000,answers:{[id]:'My saved answer'},marks:{}}});
 render(<CSProcessExam />);
 expect(await screen.findByDisplayValue('My saved answer')).toBeTruthy();
 expect(screen.getByText(/remaining/)).toBeTruthy();
});
