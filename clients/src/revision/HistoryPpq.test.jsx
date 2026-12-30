import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import HistoryPpq from './HistoryPpq';
import { historyPpqCatalog } from './historyPpqCatalog.mjs';

test('catalogue keeps official variants, references, objectives and links distinct',()=>{
 expect(historyPpqCatalog).toHaveLength(44);
 expect(new Set(historyPpqCatalog.map((item)=>item.id)).size).toBe(44);
 expect(historyPpqCatalog.every((item)=>item.paperUrl.startsWith('https://qualifications.pearson.com/') && item.schemeUrl.startsWith('https://qualifications.pearson.com/'))).toBe(true);
 expect(historyPpqCatalog.find((item)=>item.reference==='A2(c)').ao).toBe('AO3 / AO4');
});
test('filters and saves an answer for the selected reference',async()=>{
 jest.useFakeTimers();
 const save=jest.fn().mockResolvedValue(undefined);
 render(<HistoryPpq onSave={save} />);
 fireEvent.change(screen.getByLabelText('Topic'),{target:{value:'Russia'}});
 fireEvent.change(screen.getByLabelText('Marks'),{target:{value:'8'}});
 fireEvent.change(screen.getByLabelText('Variant'),{target:{value:'Standard'}});
 fireEvent.change(screen.getByLabelText('Year'),{target:{value:'2024'}});
 fireEvent.click(screen.getByRole('button',{name:/Russia · A2\(b\)/}));
 expect(screen.getByRole('link',{name:'Open official question and sources'})).toHaveAttribute('href',expect.stringContaining('4hi1-02-que-20240605.pdf'));
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'My analysis'}});
 await act(async()=>{jest.advanceTimersByTime(900);});
 expect(save).toHaveBeenCalledWith({'2024-jun-ra2b':{answer:'My analysis'}});
 jest.useRealTimers();
});

test('shows previous attempts for a selected paper and filters attempted questions',()=>{
 render(<HistoryPpq attempts={[{id:'attempt-12345678',questionId:'2024-jun-g3a',createdAt:Date.now(),answer:'Previous answer',mark:3}]} />);
 fireEvent.change(screen.getByLabelText('Progress'),{target:{value:'Attempted'}});
 expect(screen.getByText(/1 references/)).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:/2024 Standard · Germany · 3\(a\)/}));
 expect(screen.getByText('Previous answer')).toBeInTheDocument();
 expect(screen.getByText(/Self-assessed 3 \/ 6/)).toBeInTheDocument();
});
