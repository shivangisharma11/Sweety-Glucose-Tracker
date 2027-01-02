
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Activity } from "lucide-react";

const timeSlotLabels = {
  morning: "Morning fasting",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner",
};

const GlucoseChart = ({ readings = [] }) => {
  const chartData = [...readings]
    .sort(
      (a, b) =>
        new Date(a.reading_date).getTime() -
        new Date(b.reading_date).getTime()
    )
    .map((reading) => {
      const date = new Date(reading.reading_date);

      return {
        ...reading,
        dateLabel: date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        label: `${date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        })} · ${timeSlotLabels[reading.time_slot] || reading.time_slot}`,
        glucose: Number(reading.value),
      };
    });

  return (
    <section className="glucose-chart-section">
      <div className="chart-heading">
        <div>
          <h2>Glucose trends</h2>
          <p>Track how your glucose readings change over time.</p>
        </div>
        <Activity size={23} />
      </div>

      {chartData.length === 0 ? (
        <div className="chart-empty">
          <Activity size={30} />
          <p>No readings available yet.</p>
          <span>Add glucose readings to see your trends.</span>
        </div>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={chartData}
              margin={{ top: 15, right: 15, left: 0, bottom: 10 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e8eeeb"
              />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#82918b" }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />

              <YAxis
                domain={["auto", "auto"]}
                tick={{ fontSize: 12, fill: "#82918b" }}
                tickLine={false}
                axisLine={false}
                width={45}
                label={{
                  value: "mg/dL",
                  angle: -90,
                  position: "insideLeft",
                  style: { fill: "#82918b", fontSize: 11 },
                }}
              />

              <Tooltip
                formatter={(value) => [`${value} mg/dL`, "Glucose"]}
                labelFormatter={(label) => label}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e8eeeb",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
                }}
              />

              <Line
                type="monotone"
                dataKey="glucose"
                stroke="#16866b"
                strokeWidth={3}
                dot={{ r: 4, fill: "#16866b", strokeWidth: 2 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};

export default GlucoseChart;
