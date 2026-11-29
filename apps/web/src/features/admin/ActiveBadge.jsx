import { Badge } from '../../components/ui.jsx';

export default function ActiveBadge({ isActive }) {
  if (isActive) return <Badge tone="pass">Active</Badge>;
  return <Badge>Inactive</Badge>;
}
