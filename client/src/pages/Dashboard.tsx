import { useState } from "react";
import { Link } from "wouter";
import { useRecords, useDeleteRecord } from "@/hooks/use-records";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/StatusBadge";
import { FileUpload } from "@/components/FileUpload";
import { Plus, MoreVertical, Trash2, FileText, Calendar, Search } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";

export default function Dashboard() {
  const { data: records, isLoading } = useRecords();
  const { mutate: deleteRecord } = useDeleteRecord();
  const [searchTerm, setSearchTerm] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);

  const filteredRecords = records?.filter(r => 
    r.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Sleep Records</h1>
            <p className="text-muted-foreground mt-1">
              Manage and analyze your sleep recordings.
            </p>
          </div>
          
          <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                <Plus className="w-5 h-5 mr-2" />
                Upload Recording
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Upload New Recording</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <FileUpload />
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4 bg-card p-2 rounded-xl border shadow-sm max-w-md">
          <Search className="w-5 h-5 text-muted-foreground ml-2" />
          <Input 
            placeholder="Search records..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-none shadow-none focus-visible:ring-0"
          />
        </div>

        {/* Records Table */}
        <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[300px]">Recording Name</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                // Loading Skeleton
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-32 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-6 w-20 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-8 w-8 ml-auto bg-muted rounded animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : filteredRecords?.length === 0 ? (
                // Empty State
                <TableRow>
                  <TableCell colSpan={5} className="h-[400px] text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <FileText className="w-12 h-12 mb-4 opacity-20" />
                      <p className="text-lg font-medium">No records found</p>
                      <p className="text-sm">Upload a new recording to get started.</p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => setUploadOpen(true)}
                      >
                        Upload Now
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                // Data Rows
                filteredRecords?.map((record) => (
                  <TableRow key={record.id} className="group hover:bg-muted/30 transition-colors">
                    <TableCell className="font-medium">
                      <Link href={`/records/${record.id}`} className="flex items-center gap-2 hover:text-primary transition-colors">
                        <div className="p-2 bg-primary/10 text-primary rounded-lg group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          <FileText className="w-4 h-4" />
                        </div>
                        {record.filename}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" />
                        {record.uploadDate ? format(new Date(record.uploadDate), "MMM d, yyyy") : "N/A"}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {record.metadata?.duration 
                        ? `${(record.metadata.duration / 3600).toFixed(1)}h` 
                        : "--"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={record.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <Link href={`/records/${record.id}`}>
                            <DropdownMenuItem className="cursor-pointer">
                              View Details
                            </DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem 
                            className="text-destructive focus:text-destructive cursor-pointer"
                            onClick={() => {
                              if (confirm("Are you sure you want to delete this record?")) {
                                deleteRecord(record.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppLayout>
  );
}
