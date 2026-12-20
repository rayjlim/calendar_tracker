import React, {
  cloneElement,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  // eslint-disable-next-line import/no-unresolved
} from 'react-native';
import {
  addDays,
  endOfMonth,
  endOfYear,
  format,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
} from 'date-fns';
import CalendarHeatmap from 'react-calendar-heatmap';
import { toast } from 'react-toastify';
import PropTypes from 'prop-types';

import { FULL_DATE_FORMAT, REST_ENDPOINT } from '../constants';
import '../styles/recordForm.css';
import 'react-calendar-heatmap/dist/styles.css';
import 'react-toastify/dist/ReactToastify.css';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const POSITIVE_FILL = '#2da44e';
const OUT_OF_RANGE_FILL = '#f0883e';
const EMPTY_FILL = '#ebedf0';

const RANGES = [
  { id: '4w', label: 'Last 4 weeks' },
  { id: '7d', label: 'Last 7 days' },
  { id: '4m', label: 'Last 4 months' },
  { id: 'month', label: 'Current month' },
  { id: 'year', label: 'Current year' },
];

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const parseDay = value => {
  if (!value) {
    return null;
  }
  const match = String(value).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return null;
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
};

const dayKey = date => format(date, FULL_DATE_FORMAT);

const positiveDateKeys = records => {
  const totals = new Map();
  records.forEach(record => {
    const key = String(record.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) {
      return;
    }
    totals.set(key, (totals.get(key) || 0) + Number(record.count || 0));
  });
  const keys = new Set();
  totals.forEach((total, key) => {
    if (total > 0) {
      keys.add(key);
    }
  });
  return keys;
};

const rangeBounds = (rangeId, today) => {
  if (rangeId === '7d') {
    return { start: subDays(today, 6), end: today };
  }
  if (rangeId === '4w') {
    return { start: subDays(today, 27), end: today };
  }
  if (rangeId === '4m') {
    return { start: subMonths(today, 4), end: today };
  }
  if (rangeId === 'month') {
    return { start: startOfMonth(today), end: endOfMonth(today) };
  }
  return { start: startOfYear(today), end: endOfYear(today) };
};

// Pad the exclusive start so a daylight-saving hour does not add an extra cell.
const heatmapRange = (start, end) => {
  const endMidnight = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1, 2);
  const dayCount = Math.ceil(
    (endMidnight.getTime() - startDate.getTime()) / MILLISECONDS_PER_DAY,
  );
  const gridStart = addDays(endMidnight, -dayCount + 1);
  return {
    startDate,
    endDate: endMidnight,
    origin: addDays(gridStart, -gridStart.getDay()),
  };
};

const streakInfo = (positiveKeys, goalStart, today) => {
  let cursor = positiveKeys.has(dayKey(today)) ? today : subDays(today, 1);
  if (goalStart && cursor < goalStart) {
    return { days: 0, start: null };
  }
  let days = 0;
  let start = null;
  while (positiveKeys.has(dayKey(cursor))) {
    if (goalStart && cursor < goalStart) {
      break;
    }
    days += 1;
    start = cursor;
    cursor = subDays(cursor, 1);
  }
  return { days, start };
};

const fillForDay = (day, today, goalStart, positiveKeys) => {
  const beforeGoal = goalStart && day < goalStart;
  if (beforeGoal || day > today) {
    return OUT_OF_RANGE_FILL;
  }
  if (positiveKeys.has(dayKey(day))) {
    return POSITIVE_FILL;
  }
  return EMPTY_FILL;
};

const styles = StyleSheet.create({
  container: {
    padding: '.5rem',
  },
  heading: {
    fontSize: '1.2rem',
    fontWeight: '600',
    marginBottom: '.5rem',
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
    padding: '.25rem 0',
  },
  cell: {
    flex: 1,
    padding: '0 .25rem',
  },
  stat: {
    marginBottom: '.25rem',
  },
  ranges: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  legend: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: '.5rem',
  },
  swatch: {
    width: 12,
    height: 12,
    marginRight: 6,
  },
  legendLabel: {
    marginRight: 12,
  },
  section: {
    marginTop: '1rem',
    marginBottom: '1rem',
  },
});

const TrackRecords = ({ track, onBack }) => {
  const [records, setRecords] = useState([]);
  const [rangeId, setRangeId] = useState('4w');

  useEffect(() => {
    (async () => {
      const url = `${REST_ENDPOINT}/track/${track.id}/records`;
      try {
        const response = await fetch(url, { method: 'GET', cache: 'no-cache' });
        if (response.ok) {
          const results = await response.json();
          setRecords(Array.isArray(results.records) ? results.records : []);
        } else {
          toast.error('Network response was not OK');
        }
      } catch (error) {
        toast.error(`Error: ${error}`);
      }
    })();
  }, [track.id]);

  const today = startOfToday();
  const goalStart = parseDay(track.goal_start_date);
  const positiveKeys = useMemo(() => positiveDateKeys(records), [records]);
  const streak = streakInfo(positiveKeys, goalStart, today);
  const bounds = rangeBounds(rangeId, today);
  const heatmap = heatmapRange(bounds.start, bounds.end);
  const streakDaysLabel = streak.days === 1 ? 'day' : 'days';

  return (
    <View style={styles.container}>
      <button type="button" className="action-button" onClick={onBack}>
        Back
      </button>
      <Text style={styles.heading}>
        {track.name}
        {' records'}
      </Text>
      <Text style={styles.stat}>
        {`${streak.days} ${streakDaysLabel} in a row`}
      </Text>
      <Text style={styles.stat}>
        {streak.start ? `Streak start: ${dayKey(streak.start)}` : 'Streak start: none'}
      </Text>
      <View style={styles.section}>
        <Text style={styles.heading}>Heat map</Text>
        <View style={styles.ranges}>
          {RANGES.map(range => (
            <button
              key={range.id}
              type="button"
              className={`action-button range-button${rangeId === range.id ? ' active' : ''}`}
              aria-pressed={rangeId === range.id}
              onClick={() => setRangeId(range.id)}
            >
              {range.label}
            </button>
          ))}
        </View>
        <div className="chain-heatmap">
          <CalendarHeatmap
            startDate={heatmap.startDate}
            endDate={heatmap.endDate}
            values={[]}
            showWeekdayLabels
            classForValue={() => 'color-empty'}
            transformDayElement={(element, value, index) => {
              const day = addDays(heatmap.origin, index);
              const title = [dayKey(day), value && value.count].filter(Boolean).join(' ');
              return cloneElement(
                element,
                { style: { fill: fillForDay(day, today, goalStart, positiveKeys) } },
                <title>{title}</title>,
              );
            }}
          />
        </div>
        <View style={styles.legend}>
          <View style={[styles.swatch, { backgroundColor: POSITIVE_FILL }]} />
          <Text style={styles.legendLabel}>Done</Text>
          <View style={[styles.swatch, { backgroundColor: OUT_OF_RANGE_FILL }]} />
          <Text style={styles.legendLabel}>Before goal or upcoming</Text>
          <View style={[styles.swatch, { backgroundColor: EMPTY_FILL }]} />
          <Text style={styles.legendLabel}>Missed</Text>
        </View>
      </View>
      <View>
        <View style={styles.row}>
          {/* <Text style={styles.cell}>ID</Text> */}
          <Text style={styles.cell}>Date</Text>
          <Text style={styles.cell}>Count</Text>
          <Text style={styles.cell}>Comment</Text>
        </View>
        {records.map(record => (
          <View style={styles.row} key={record.id}>
            {/* <Text style={styles.cell}>{record.id}</Text> */}
            <Text style={styles.cell}>
              {record.date ? String(record.date).slice(0, 10) : ''}
            </Text>
            <Text style={styles.cell}>{record.count}</Text>
            <Text style={styles.cell}>{record.comment}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

TrackRecords.propTypes = {
  track: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string,
    goal_start_date: PropTypes.string,
  }).isRequired,
  onBack: PropTypes.func.isRequired,
};

export default TrackRecords;
