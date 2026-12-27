import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

const colors = {
  Applied: '#6366f1',
  Interview: '#f59e0b',
  Offer: '#8b5cf6',
  Selected: '#10b981',
  Rejected: '#ef4444',
}

export default function StatusChart({ data }) {
  return (
    <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
      <div role="img" aria-label="Application counts by status" className="h-56 w-full sm:w-2/3">
        {data.some((item) => item.value > 0) ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>{data.map((entry) => <Cell key={entry.name} fill={colors[entry.name]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <div className="grid h-full place-items-center text-sm text-slate-500">No status data</div>}
      </div>
      <ul aria-label="Chart legend" className="grid w-full grid-cols-2 gap-2 text-sm sm:w-auto sm:grid-cols-1">
        {data.map((entry) => <li key={entry.name} className="flex items-center gap-2 text-slate-600"><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: colors[entry.name] }} />{entry.name}<span className="ml-auto font-medium text-slate-900">{entry.value}</span></li>)}
      </ul>
    </div>
  )
}
