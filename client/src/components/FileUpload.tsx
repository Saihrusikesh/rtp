import { useState, useRef } from "react";
import { Upload, FileAudio, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useUploadRecord } from "@/hooks/use-records";
import { cn } from "@/lib/utils";

export function FileUpload() {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { mutate: upload, isPending, isError } = useUploadRecord();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      // Basic validation for common sleep data formats
      if (file.name.match(/\.(edf|csv|txt|wav)$/i)) {
        setSelectedFile(file);
      } else {
        alert("Please upload a supported format (.edf, .csv, .txt, .wav)");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      upload(selectedFile, {
        onSuccess: () => {
          setSelectedFile(null);
        }
      });
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {!selectedFile ? (
        <div
          className={cn(
            "relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer bg-muted/30",
            dragActive 
              ? "border-primary bg-primary/5 scale-[1.01]" 
              : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".edf,.csv,.txt,.wav"
            onChange={handleChange}
          />
          
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="p-4 rounded-full bg-primary/10 text-primary">
              <Upload className="w-8 h-8" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground">
                Drop your recording here
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                or click to browse (.edf, .csv, .txt)
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-card border rounded-xl p-6 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-primary/10 rounded-lg text-primary">
                <FileAudio className="w-6 h-6" />
              </div>
              <div className="overflow-hidden">
                <p className="font-medium truncate max-w-[200px]" title={selectedFile.name}>
                  {selectedFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            {!isPending && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedFile(null)}
                className="text-muted-foreground hover:text-destructive -mr-2 -mt-2"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          {isPending ? (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Uploading...</span>
                <span>In progress</span>
              </div>
              <Progress value={undefined} className="h-2 w-full animate-pulse" />
            </div>
          ) : (
            <div className="flex gap-3">
              <Button 
                onClick={handleUpload} 
                className="w-full font-semibold shadow-lg shadow-primary/20"
              >
                Upload File
              </Button>
            </div>
          )}

          {isError && (
            <div className="mt-3 flex items-center text-sm text-destructive bg-destructive/10 p-2 rounded-lg">
              <AlertCircle className="w-4 h-4 mr-2" />
              Upload failed. Please try again.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
