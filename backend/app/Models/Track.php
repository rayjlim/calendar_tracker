<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Track extends Model
{
    use HasFactory;

    public $table = "cpc_tracks";
    public $timestamps = false;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'name',
        'type',
        'shortcode',
        'is_archived',
        'points',
        'goal_value',
        'goal_date',
        'average_over_time',
        'average_period'
    ];

    /**
     * The attributes that should be cast to native types.
     *
     * @var array
     */
    protected $casts = [
        'is_archived' => 'boolean',
        'average_over_time' => 'boolean',
        'goal_date' => 'date',
    ];

    public function records()
    {
        return $this->hasMany(Record::class, 'goalId', 'id');
    }
}
