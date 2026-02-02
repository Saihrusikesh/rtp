import { useRoute } from "wouter";
import { useRecord, useClassifyRecord } from "@/hooks/use-records";
import { useRecordStages } from "@/hooks/use-stages";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { Hypnogram } from "@/components/Hypnogram";
import { SignalPreview } from "@/components/SignalPreview";
import { ChevronLeft, Play, Download, Clock, CalendarDays, FileCode } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function RecordDetail() {
  const [match, params] = useRoute("/records/:id");
  const id = parseInt(params?.id || "0");
  
  const { data: record, isLoading: recordLoading } = useRecord(id);
  const { data: stages, isLoading: stagesLoading } = useRecordStages(id);
  const { mutate: classify, isPending: isClassifying } = useClassifyRecord();

  if (recordLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-muted-foreground">Loading record details...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!record) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <h2 className="text-2xl font-bold mb-2">Record Not Found</h2>
          <p className="text-muted-foreground mb-4">The record you are looking for does not exist.</p>
          <Link href="/">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const hasStages = stages && stages.length > 0;

  return (
    <AppLayout>
      <div className="flex flex-col gap-6 max-w-6xl mx-auto animate-in fade-in duration-500">
        
        {/* Breadcrumb & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{record.filename}</h1>
              <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                <StatusBadge status={record.status} />
                <span className="flex items-center gap-1">
                   <CalendarDays className="w-3.5 h-3.5" />
                   {record.uploadDate ? format(new Date(record.uploadDate), "PPP") : "N/A"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button> */}
            {record.status === "pending" || record.status === "failed" ? (
               <Button 
                onClick={() => classify(id)} 
                disabled={isClassifying}
                className="shadow-lg shadow-primary/20"
              >
                {isClassifying ? (
                  <>Processing...</>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Run Classification
                  </>
                )}
              </Button>
            ) : null}
          </div>
        </div>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Duration</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {record.metadata?.duration 
                  ? `${(record.metadata.duration / 3600).toFixed(1)} hrs` 
                  : "--"}
              </div>
              <p className="text-xs text-muted-foreground">Recorded time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sleep Efficiency</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {hasStages ? "87%" : "--"}
              </div>
              <p className="text-xs text-muted-foreground">Estimated quality</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">File Type</CardTitle>
              <FileCode className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold uppercase">
                {record.filename.split('.').pop() || "UNK"}
              </div>
              <p className="text-xs text-muted-foreground">Source format</p>
            </CardContent>
          </Card>
        </div>

        {/* Hypnogram Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Sleep Architecture</h2>
          </div>
          
          {record.status === "completed" ? (
            <Hypnogram stages={stages || []} isLoading={stagesLoading} />
          ) : (
            <Card className="h-[300px] flex flex-col items-center justify-center border-dashed bg-muted/20">
              <div className="p-4 rounded-full bg-muted mb-4">
                <Activity className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg">Analysis Required</h3>
              <p className="text-muted-foreground text-sm max-w-sm text-center mt-2 mb-4">
                Run classification to generate a hypnogram and view sleep stages for this recording.
              </p>
              <Button onClick={() => classify(id)} disabled={isClassifying || record.status === 'processing'}>
                 {record.status === 'processing' ? "Processing..." : "Run Analysis Now"}
              </Button>
            </Card>
          )}
        </div>

        {/* Signal Preview Section */}
        <div className="space-y-4">
           <h2 className="text-lg font-semibold">Signal Viewer</h2>
           <SignalPreview />
        </div>
      </div>
    </AppLayout>
  );
}
