<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MultichoiceOptionsModel extends Model
{
    /** @use HasFactory<\Database\Factories\MultichoiceOptionsModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "multichoice_options";
}
