<?php

namespace App\Http\Controllers;

use App\Models\Track;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class MetricsController extends Controller
{
    /**
     * API to get display metrics for Graphs
     *
     * @param $request  Request data
     */
    public function get(Request $request)
    {
        $params = $request->all();

        $params['by'] =  $params['by'] ?? 'month';
        $params['goalId'] =  $params['goalId'] ?? $_ENV['DEFAULT_GOAL_ID'];

        $MIN_YEAR = ($params['by'] == 'month') ?
            $_ENV['MONTHLY_MIN_YEAR'] : $_ENV['YEARLY_MIN_YEAR'];

        $params['start'] = $params['start'] ?? $MIN_YEAR . "-01-01";
        $params['end'] = $params['end'] ?? date('Y-m-d');

        $track = Track::findOrFail($params['goalId']);

        if ($params['by'] == 'month') {
            $rows = $track->records()
                ->selectRaw('AVG(count) AS average, MONTH(date) AS month')
                ->whereYear('date', '>=', $params['start'])
                ->whereYear('date', '<=', $params['end'])
                ->groupByRaw('MONTH(date)')
                ->orderByRaw('MONTH(date)')
                ->get();
        } else {
            $rows = $track->records()
                ->selectRaw('YEAR(date) AS year, AVG(count) AS average')
                ->whereYear('date', '>=', $params['start'])
                ->whereYear('date', '<=', $params['end'])
                ->groupByRaw('YEAR(date)')
                ->orderByRaw('YEAR(date)')
                ->get();
        }

        $returnObj = new \stdClass();
        $returnObj->params = $params;
        $returnObj->data = $rows;

        return json_encode($returnObj);
    }

    /**
     * Email Report
     *
     * @param $request  Request data
     *
     */
    public function emailReport(Request $request)
    {
        $params = $request->all();
        $goalId = $_ENV['DEFAULT_GOAL_ID'];
        $month = $params['month'] ??  date('m');
        $day = $params['day'] ??  date('d');

        $entries = DB::select(
            '
            SELECT *
            FROM `cpc_logs`
            WHERE goalId = ?
            AND  MONTH(date) = ?
            AND DAY(date) = ?
            ORDER BY YEAR(date) DESC',
            [
                $_ENV['DEFAULT_GOAL_ID'],
                $month,
                $day
            ]
        );
        $timestamp = strtotime("-1 year", time());
        $ytdStart = date('Y-m-d', $timestamp);
        $ytdEnd = date_create()->format('Y-m-d');

        $ytdLogs = DB::select(
            '
            SELECT YEAR(date) AS year, AVG(count) AS average
            FROM `cpc_logs`
            WHERE goalId = ?
            AND date BETWEEN ? AND ?
            GROUP BY YEAR(date) ',
            [
                $goalId,
                $ytdStart,
                $ytdEnd
            ]
        );

        $yearAvg = $ytdLogs[0];
        $printedNonWeight = array_reduce(
            $entries,
            function ($carry, $item) {
                $entryDay = new \DateTime($item->date);
                $message =  "<li>" . $entryDay->format('Y-D')
                    . ': ' . $item->count
                    . ': ' . $item->comment . "</li>";
                return $carry .= $message;
            }
        );

        $message = "<HTML><BODY>" .
            "<h1>Weight Trends</h1>" .
            "<a href=\"" . $_ENV['APP_URL'] . "\">Log Entry</a>" .
            "<h2>" . $ytdLogs[0]->year . " past Year, Average: " .
            number_format($yearAvg->average, 2) . "</h2>" .
            "<ul>" .
            $printedNonWeight .
            "</ul></BODY></HTML>";

        $subject = "On this day " . date('M d');
        $to =  $_ENV['REPORT_TO'];

        $headers = "From: tracks@" . $_ENV['ORIGIN'] . "\r\n";
        $headers .= "Reply-To: " . $_ENV['REPORT_TO'] . "\r\n";
        $headers .= "X-Mailer: PHP/" . phpversion();
        $headers .= "MIME-Version: 1.0\r\n";
        $headers .= "Content-Type: text/html; charset=ISO-8859-1\r\n";
        echo $to;
        echo $subject;
        echo $message;

        mail($to, $subject, $message, $headers);
        return "mail is sent";
    }

    /**
     * API to get years
     *
     * @param $request  Request data
     */
    public function years(Request $request)
    {
        $params = $request->all();
        $params['goalId'] =  $params['goalId'] ?? $_ENV['DEFAULT_GOAL_ID'];
        $track = Track::findOrFail($params['goalId']);
        $rows = $track->records()
                ->selectRaw('YEAR(date) AS year')
                ->groupByRaw('YEAR(date)')
                ->orderByRaw('YEAR(date) desc')
                ->get();
        $returnObj = new \stdClass();
        $returnObj->params = $params;
        $returnObj->data = $rows->pluck('year');

        return json_encode($returnObj);
    }


}
