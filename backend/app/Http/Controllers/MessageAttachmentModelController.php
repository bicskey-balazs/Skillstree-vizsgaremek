<?php

namespace App\Http\Controllers;

use App\Models\MessageAttachmentModel;
use App\Http\Requests\StoreMessageAttachmentModelRequest;
use App\Http\Requests\UpdateMessageAttachmentModelRequest;
use Illuminate\Support\Facades\DB;

class MessageAttachmentModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return MessageAttachmentModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreMessageAttachmentModelRequest $request)
    {
        $data = MessageAttachmentModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("message_attachments")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateMessageAttachmentModelRequest $request, $id)
    {
        DB::table("message_attachments")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("message_attachments")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
