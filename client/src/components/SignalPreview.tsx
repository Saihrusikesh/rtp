import { Card, CardContent } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line } from "recharts";

// Generate fake signal data
const generateSignal = (length: number, frequency: number, amplitude: number) => {
  return Array.from({ length }, (_, i) => ({
    time: i,
    value: Math.sin(i * frequency) * amplitude + (Math.random() - 0.5) * (amplitude * 0.5)
  }));
};

const data1 = generateSignal(100, 0.2, 50);
const data2 = generateSignal(100, 0.5, 30);
const data3 = generateSignal(100, 0.1, 80);

export function SignalPreview() {
  return (
    <Card>
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">Signal Preview (Mock)</h3>
        <p className="text-xs text-muted-foreground">EEG Fpz-Cz • Pz-Oz • EOG horizontal</p>
      </div>
      <CardContent className="p-0">
        <div className="flex flex-col divide-y">
          {[data1, data2, data3].map((data, index) => (
            <div key={index} className="h-16 w-full relative group">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--muted-foreground))" 
                    strokeWidth={1} 
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="absolute top-2 left-2 text-[10px] font-mono text-muted-foreground/50 bg-background/80 px-1 rounded">
                CH {index + 1}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
