import React, { useState, useRef } from 'react';

interface VideoUploaderProps {
    token: string;
    onUploadSuccess?: (url: string) => void;
}

export default function VideoUploader({ token, onUploadSuccess }: VideoUploaderProps) {
    const [status, setStatus] = useState<'idle' | 'requesting' | 'uploading' | 'success' | 'error'>('idle');
    const [fileName, setFileName] = useState<string>('');
    
    // Use a ref to hide the actual input and trigger it via a nicer UI container
    const fileInputRef = useRef<HTMLInputElement>(null);

    const uploadVideo = async (selectedFile: File) => {
        try {
            setStatus('requesting');
            setFileName(selectedFile.name);

            const extension = selectedFile.name.split('.').pop();
            
            const backendResponse = await fetch(`http://skillstree-vizsgaremek-backend.jcloud.jedlik.cloud/api/upload/generate-video-url`, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({
                    file_name: selectedFile.name,
                    content_type: selectedFile.type,
                    extension: extension
                })
            });

            if (!backendResponse.ok) {
                const errorData = await backendResponse.json();
                console.error("Validation Errors:", errorData);
                throw new Error('Failed to get upload URL');
            }
            
            const data = await backendResponse.json();
            // Safely handle the URL depending on how Laravel returns it
            const cloudflareUploadUrl = typeof data.upload_url === 'string' ? data.upload_url : data.upload_url.url;
            const publicVideoUrl = data.preview_video_url;

            setStatus('uploading');

            const cloudflareResponse = await fetch(cloudflareUploadUrl, {
                method: 'PUT',
                body: selectedFile,
                headers: {
                    'Content-Type': selectedFile.type 
                }
            });

            if (!cloudflareResponse.ok) throw new Error('Failed to upload to Cloudflare');

            setStatus('success');
            
            if (onUploadSuccess) {
                onUploadSuccess(publicVideoUrl);
            }

        } catch (error) {
            console.error("Upload error:", error);
            setStatus('error');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const selectedFile = e.target.files[0];
            // Start the upload immediately without waiting for a button click
            uploadVideo(selectedFile);
        }
    };

    const isBusy = status === 'requesting' || status === 'uploading';

    return (
        <div className="w-full mt-2">
            {/* Hidden actual file input */}
            <input 
                type="file" 
                accept="video/*" 
                ref={fileInputRef}
                onChange={handleFileChange}
                disabled={isBusy}
                className="hidden"
            />

            {/* Styled clickable area */}
            <div 
                onClick={() => !isBusy && fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg transition-colors ${
                    isBusy ? 'bg-slate-50 border-slate-300 cursor-not-allowed' : 
                    status === 'success' ? 'bg-emerald-50 border-emerald-400 cursor-pointer hover:bg-emerald-100' :
                    status === 'error' ? 'bg-red-50 border-red-400 cursor-pointer hover:bg-red-100' :
                    'bg-slate-50 border-slate-300 cursor-pointer hover:bg-slate-100'
                }`}
            >
                {status === 'idle' && (
                    <div className="text-center">
                        <svg className="mx-auto h-8 w-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-sm text-slate-600 font-medium">Click to select a video</p>
                        <p className="text-xs text-slate-400 mt-1">MP4, MOV, WEBM, AVI</p>
                    </div>
                )}

                {status === 'requesting' && (
                    <div className="text-center text-slate-600">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-2"></div>
                        <p className="text-sm font-medium">Securing connection...</p>
                    </div>
                )}

                {status === 'uploading' && (
                    <div className="text-center text-emerald-600">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-2"></div>
                        <p className="text-sm font-medium">Uploading video...</p>
                        <p className="text-xs text-emerald-500 mt-1 truncate max-w-xs mx-auto">{fileName}</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="text-center text-emerald-700">
                        <svg className="mx-auto h-8 w-8 text-emerald-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <p className="text-sm font-medium">Upload Complete!</p>
                        <p className="text-xs text-emerald-600 mt-1 truncate max-w-xs mx-auto">{fileName}</p>
                        <p className="text-xs text-emerald-500 mt-2 hover:underline">Click to replace</p>
                    </div>
                )}

                {status === 'error' && (
                    <div className="text-center text-red-600">
                        <svg className="mx-auto h-8 w-8 text-red-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-sm font-medium">Upload failed</p>
                        <p className="text-xs text-red-500 mt-1">Click to try again</p>
                    </div>
                )}
            </div>
        </div>
    );
}