<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Record extends Model
{
    use  HasFactory;

    public $table = "cpc_logs";
    public $timestamps = false;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'goalId',
        'points',
        'date',
        'count',
        'comment'
    ];
    public function track()
    {
        return $this->belongsTo(Track::class, 'goalId', 'id');
    }
}
