import React from 'react';

interface TableProps {
  headers: string[];
  children: React.ReactNode;
}

export const Table = ({ headers, children }: TableProps) => {
  return (
    <div className="w-full overflow-x-auto rounded-xl">
      <table className="w-full text-left border-collapse text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-semibold uppercase text-xs tracking-wider">
          <tr>
            {headers.map((header, index) => (
              <th key={index} className="p-3">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 bg-white dark:bg-slate-900/20">
          {children}
        </tbody>
      </table>
    </div>
  );
};