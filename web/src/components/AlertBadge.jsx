import { severityColor } from '../utils/formatters.js';

export default function AlertBadge({ severity }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${severityColor(severity)}`}>
      {severity}
    </span>
  );
}
