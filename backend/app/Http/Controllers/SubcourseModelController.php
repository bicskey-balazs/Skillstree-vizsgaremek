<?php

namespace App\Http\Controllers;

use App\Models\SubcourseModel;
use App\Http\Requests\StoreSubcourseModelRequest;
use App\Http\Requests\UpdateSubcourseModelRequest;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;

use function Pest\Laravel\get;

class SubcourseModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return SubcourseModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreSubcourseModelRequest $request)
    {
        $CurrentMaxIndex = 0;
        $AllSubCourses = SubcourseModel::all();
        foreach($AllSubCourses as $SubCourse){
            if ($SubCourse->index > $CurrentMaxIndex) {
                $CurrentMaxIndex = $SubCourse->index;
            }
        }
        $EditedRequest = $request->validated();
        $EditedRequest["index"] = $CurrentMaxIndex + 1;
        $data = SubcourseModel::create($EditedRequest);
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("subcourses")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateSubcourseModelRequest $request, $id)
    {
        DB::table("subcourses")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("users")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }

    public function GetLessons($id){
        $Target = SubcourseModel::with("lessons")->where("id", "=", $id)->get();
        $Target->findOrFail($id); // 404 check
        return $Target[0]->lessons;
    }
}
