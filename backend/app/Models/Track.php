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
        'is_daily_chain',
        'is_weekly_chain',
        'shortcode',
        'is_archived',
        'points',
        'goal_value',
        'goal_start_date',
        'goal_target_date',
        'average_over_time',
        'average_period'
    ];

    /**
     * The attributes that should be cast to native types.
     *
     * @var array
     */
    protected $casts = [
        'is_daily_chain' => 'boolean',
        'is_weekly_chain' => 'boolean',
        'is_archived' => 'boolean',
        'average_over_time' => 'boolean',
        'goal_start_date' => 'date',
        'goal_target_date' => 'date',
    ];

    public function records()
    {
        return $this->hasMany(Record::class, 'goalId', 'id');
    }

    /**
     * Prepare a date for array / JSON serialization.
     *
     * @param  \DateTimeInterface  $date
     * @return string
     */
    protected function serializeDate(\DateTimeInterface $date)
    {
        return $date->format('Y-m-d');
    }
}
