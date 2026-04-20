<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class VideoUploadController extends Controller
{
    public function generateUrl(Request $request)
    {
        $request->validate([
            'extension' => 'required|string|in:mp4,mov,webm,avi,ogv,ogx,mkv',
        ]);

        $extension = $request->input('extension');
        
        $FileName = 'courses/videos/' . Str::uuid() . '.' . $extension;

        $UploadUrl = Storage::disk('r2')->temporaryUploadUrl(
            $FileName,
            now()->addMinutes(30)
        );

        $PublicUrl = config('filesystems.disks.r2.url') . '/' . $FileName;

        return response()->json([
            'upload_url' => $UploadUrl,
            'preview_video_url' => $PublicUrl, // Naming it exactly what your database expects!
            'path' => $FileName,
        ]);
    }
}
