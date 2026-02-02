import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea
} from "recharts";
import type { SleepStage } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

interface HypnogramProps {
  stages: SleepStage[];
  isLoading?: boolean;
}

const STAGE_MAP: Record<string, number> = {
  "Wake": 5,
  "REM": 4,
  "N1": 3,
  "N2": 2,
  "N3": 1
};

const REVERSE_STAGE_MAP: Record<number, string> = {
  5: "Wake",
  4: "REM",
  3: "N1",
  2: "N2",
  1: "N3"
};

const STAGE_COLORS: Record<string, string> = {
  "Wake": "hsl(var(--stage-wake))",
  "REM": "hsl(var(--stage-rem))",
  "N1": "hsl(var(--stage-n1))",
  "N2": "hsl(var(--stage-n2))",
  "N3": "hsl(var(--stage-n3))",
};

export function Hypnogram({ stages, isLoading }: HypnogramProps) {
  const data = useMemo(() => {
    if (!stages || stages.length === 0) return [];
    
    // Sort stages by start time just in case
    const sorted = [...stages].sort((a, b) => a.startTime - b.startTime);
    
    return sorted.map(s => ({
      time: s.startTime / 3600, // Convert seconds to hours for X-axis
      stageValue: STAGE_MAP[s.stage] || 0,
      stageName: s.stage,
      rawTime: s.startTime
    }));
  }, [stages]);

  if (isLoading) {
    return (
      <Card className="h-[300px] flex items-center justify-center bg-muted/20 animate-pulse">
        <span className="text-muted-foreground">Loading hypnogram...</span>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card className="h-[300px] flex items-center justify-center border-dashed">
        <span className="text-muted-foreground">No sleep stages data available yet</span>
      </Card>
    );
  }

  // Format tooltip content
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      const hours = Math.floor(dataPoint.rawTime / 3600);
      const minutes = Math.floor((dataPoint.rawTime % 3600) / 60);
      
      return (
        <div className="bg-popover border border-border px-3 py-2 rounded-lg shadow-lg text-sm">
          <p className="font-semibold">{dataPoint.stageName}</p>
          <p className="text-muted-foreground text-xs">
            Time: {hours}h {minutes}m
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>Sleep Hypnogram</span>
          <div className="flex gap-4 text-xs font-normal">
            {Object.keys(STAGE_COLORS).map(stage => (
              <div key={stage} className="flex items-center gap-1.5">
                <span 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: STAGE_COLORS[stage] }}
                />
                <span className="text-muted-foreground">{stage}</span>
              </div>
            ))}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 30, left: 10, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
              
              <XAxis 
                dataKey="time" 
                type="number"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(val) => `${val.toFixed(1)}h`}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                label={{ value: "Hours from onset", position: "bottom", offset: 0, fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              />
              
              <YAxis 
                type="number" 
                domain={[0.5, 5.5]} 
                ticks={[1, 2, 3, 4, 5]}
                tickFormatter={(val) => REVERSE_STAGE_MAP[val]}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                width={40}
              />
              
              <Tooltip content={<CustomTooltip />} />
              
              <Line
                type="stepAfter"
                dataKey="stageValue"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "hsl(var(--primary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
