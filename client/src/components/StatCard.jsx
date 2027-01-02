
import { TrendingUp, TrendingDown, Activity, BarChart3 } from "lucide-react";

const icons = {
  highest: TrendingUp,
  lowest: TrendingDown,
  average: Activity,
  total: BarChart3,
};

const StatCard = ({ type, title, value, unit }) => {
  const Icon = icons[type] || Activity;

  return (
    <div className={`stat-card stat-${type}`}>
      <div className="stat-card-top">
        <div className="stat-icon">
          <Icon size={21} />
        </div>
        <span>{title}</span>
      </div>

      <div className="stat-value">
        <strong>{value ?? "--"}</strong>
        <span>{unit}</span>
      </div>
    </div>
  );
};

export default StatCard;
