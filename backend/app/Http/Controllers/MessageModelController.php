<?php

namespace App\Http\Controllers;

use App\Models\MessageModel;
use App\Http\Requests\StoreMessageModelRequest;
use App\Http\Requests\UpdateMessageModelRequest;
use Exception;
use Illuminate\Support\Facades\DB;

class MessageModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // NEW: Load the attachments along with the messages
        return MessageModel::with('attachments')->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreMessageModelRequest $request)
    {
        // 1. Create the main message using the validated data
        // (It ignores 'attachment_path' for the main table because of your $fillable/$guarded rules)
        $message = MessageModel::create($request->validated());

        // 2. NEW: Check if the frontend sent an attachment_path
        $attachmentPath = $request->input('attachment_path');
        
        if ($attachmentPath) {
            // Save it to the message_attachments table using the relationship
            $message->attachments()->create([
                'type' => 'image',
                'url' => $attachmentPath,
            ]);
        }

        // 3. Return the new message, making sure to load the attachments so the frontend gets them instantly
        return $message->load('attachments');
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        // NEW: Switched from DB::table to Eloquent so we can use ->with('attachments')
        $Target = MessageModel::with('attachments')->where("id", "=", $id)->get();
        
        if (!$Target) {
            return response(["message" => "Target not found"], 404);
        }
        
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateMessageModelRequest $request, $id)
    {
        DB::table("messages")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("messages")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"], 404);
        }
        return response()->noContent();
    }

    public function GetSender($id){
        $Result = MessageModel::with("sender")->where("id", "=", $id)->get();
        try{
            $Result->findOrFail($id);
        }catch(Exception $e){
            return response()->json(["message" => "No Such Message"], 404);
        }
        return $Result[0]->sender;
    }
}