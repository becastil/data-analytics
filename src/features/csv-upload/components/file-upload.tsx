'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import { Upload, FileSpreadsheet, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useDataStore } from '@/store/data-store';
import { formatBytes } from '@/lib/utils';
import { toast } from 'sonner';

interface FileUploadProps {
  onUploadComplete?: () => void;
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
  const { setData, setLoading, setError } = useDataStore();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parseProgress, setParseProgress] = useState(0);

  const processFile = useCallback(
    (file: File) => {
      setLoading(true);
      setError(null);
      setParseProgress(0);

      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        worker: true,
        chunkSize: 1024 * 1024, // 1MB chunks
        complete: (results) => {
          if (results.errors.length > 0) {
            const errorMessages = results.errors
              .slice(0, 5)
              .map((e) => e.message)
              .join(', ');
            setError(`Parse errors: ${errorMessages}`);
            toast.error('Failed to parse CSV file');
            setLoading(false);
            return;
          }

          const headers = results.meta.fields || [];
          const objects = results.data as any[];
          const rows = objects.map((obj) => headers.map((h) => obj[h]));

          setData({
            headers,
            rows,
            objects,
            fileName: file.name,
            fileSize: file.size,
            uploadedAt: new Date(),
          });

          setLoading(false);
          setParseProgress(100);
          toast.success(`Successfully loaded ${objects.length} rows`);
          
          if (onUploadComplete) {
            onUploadComplete();
          }
        },
        error: (error) => {
          setError(error.message);
          toast.error('Failed to parse CSV file');
          setLoading(false);
        },
        beforeFirstChunk: () => {
          setParseProgress(10);
        },
        chunk: (results, parser) => {
          const progress = Math.min(90, (results.meta.cursor / file.size) * 100);
          setParseProgress(progress);
        },
      });
    },
    [setData, setLoading, setError, onUploadComplete]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;
      
      const file = acceptedFiles[0];
      setUploadedFile(file);
      processFile(file);
    },
    [processFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  const removeFile = () => {
    setUploadedFile(null);
    setParseProgress(0);
  };

  return (
    <div className="space-y-4">
      <Card
        {...getRootProps()}
        className={`border-2 border-dashed transition-colors cursor-pointer ${
          isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
        }`}
      >
        <CardContent className="flex flex-col items-center justify-center p-12 text-center">
          <input {...getInputProps()} />
          
          <div className="rounded-full bg-primary/10 p-4 mb-4">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          
          <h3 className="text-lg font-semibold mb-2">
            {isDragActive ? 'Drop your file here' : 'Upload CSV File'}
          </h3>
          
          <p className="text-sm text-muted-foreground mb-4">
            Drag and drop your CSV file here, or click to browse
          </p>
          
          <p className="text-xs text-muted-foreground">
            Supports CSV, XLS, XLSX files up to 50MB
          </p>
        </CardContent>
      </Card>

      {uploadedFile && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-10 w-10 text-primary" />
                <div>
                  <p className="font-medium">{uploadedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatBytes(uploadedFile.size)}
                  </p>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={removeFile}
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            {parseProgress > 0 && parseProgress < 100 && (
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Processing...</span>
                  <span>{Math.round(parseProgress)}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${parseProgress}%` }}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="rounded-lg bg-muted/50 p-4">
        <div className="flex gap-2">
          <AlertCircle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>Tips for best results:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Ensure your CSV has headers in the first row</li>
              <li>Use consistent date formats</li>
              <li>Remove any summary rows at the bottom</li>
              <li>Check for special characters in column names</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}