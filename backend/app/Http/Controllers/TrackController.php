<?php

namespace App\Http\Controllers;

use App\Models\Track;
use Illuminate\Http\Request;

class TrackController extends Controller
{
    /**
     * List tracks.
     *
     * @param  Request  $request
     * @return Response
     */
    public function list(Request $request)
    {
        $params = $request->all();

        $query = Track::query();

        if (isset($params['type'])) {
            $query->where('type', $params['type']);
        }

        if (isset($params['is_archived'])) {
            $query->where('is_archived', $params['is_archived']);
        }

        $tracks = $query->orderBy('goal_start_date')->get()->toArray();

        return json_encode([
            'data' => $tracks,
            'params' => $params
        ]);
    }

    /**
     * Get a single track.
     *
     * @param  int  $id
     * @return Response
     */
    public function get($id)
    {
        $track = Track::findOrFail($id);

        return json_encode([
            'track' => $track
        ]);
    }

    /**
     * Add track.
     *
     * @param  Request  $request
     * @return Response
     */
    public function add(Request $request)
    {
        $track = new Track;
        $track->name = $request->name;
        $track->type = $request->type;
        $track->is_daily_chain = $request->input('is_daily_chain', 0);
        $track->is_weekly_chain = $request->input('is_weekly_chain', 0);
        $track->shortcode = $request->shortcode;
        $track->is_archived = $request->input('is_archived', 0);
        $track->points = $request->points;
        $track->goal_value = $request->goal_value;
        $track->goal_start_date = $request->goal_start_date;
        $track->goal_target_date = $request->input('goal_target_date', '2000-01-01');
        $track->average_over_time = $request->input('average_over_time', 0);
        $track->average_period = $request->average_period;

        $track->save();

        return json_encode([
            'success' => true,
            'track' => $track
        ]);
    }

    /**
     * Update track.
     *
     * @param  Request  $request
     * @param  int  $id
     * @return Response
     */
    public function update(Request $request, $id)
    {
        $track = Track::findOrFail($id);

        foreach ($request->all() as $field => $value) {
            if (in_array($field, $track->getFillable())) {
                $track->{$field} = $value;
            }
        }

        $track->save();

        return json_encode([
            'success' => true,
            'track' => $track
        ]);
    }

    /**
     * Delete track.
     *
     * @param  int  $id
     * @return Response
     */
    public function remove($id)
    {
        Track::findOrFail($id)->delete();

        return json_encode([
            'success' => true
        ]);
    }

    /**
     * Get records for a track.
     *
     * @param  Request  $request
     * @param  int  $id
     * @return Response
     */
    public function records(Request $request, $id)
    {
        $track = Track::findOrFail($id);

        return json_encode([
            'records' => $track->records()->orderBy('date')->get()->toArray()
        ]);
    }
}
