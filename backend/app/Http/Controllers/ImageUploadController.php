<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ImageUploadController extends Controller
{
    public function upload(Request $request)
    {
        // 1. Validate the incoming file
        // We look for 'file' because in Next.js we did: formData.append("file", selectedImage);
        $request->validate([
            'file' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120', // Max 5MB, adjust if needed
        ]);

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            
            // 2. Upload to S3
            // This automatically generates a unique filename and puts it in the 'message-attachments' folder on your S3 bucket
            $path = $file->store('message-attachments', 's3');
            
            // 3. Return the exact JSON structure Next.js is waiting for
            return response()->json([
                'path' => $path
            ], 200);
        }

        // Fallback error if something went wrong
        return response()->json([
            'message' => 'No image file provided in the request.'
        ], 400);
    }
}