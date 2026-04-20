<?php

namespace App\Http\Controllers;

use App\Models\TransactionModel;
use App\Http\Requests\StoreTransactionModelRequest;
use App\Http\Requests\UpdateTransactionModelRequest;
use Illuminate\Support\Facades\DB;

class TransactionModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return TransactionModel::paginate(50);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTransactionModelRequest $request)
    {
        $data = TransactionModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("transactions")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTransactionModelRequest $request,$id)
    {
        DB::table("transactions")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("transactions")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
