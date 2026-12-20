import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  // eslint-disable-next-line import/no-unresolved
} from 'react-native';
import { toast } from 'react-toastify';

import { REST_ENDPOINT } from '../constants';
import LogRecord from './LogRecord';
import '../styles/recordForm.css';
import 'react-toastify/dist/ReactToastify.css';

const EMPTY_FORM = {
  name: '',
  type: '',
  is_daily_chain: false,
  is_weekly_chain: false,
  shortcode: '',
  points: '',
  goal_value: '',
  goal_start_date: '',
  goal_target_date: '',
  average_period: '',
  is_archived: false,
  average_over_time: false,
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
  form: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  field: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: '.75rem',
    marginBottom: '.25rem',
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
});

const TrackManager = () => {
  const [tracks, setTracks] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchTracks = async () => {
    const url = `${REST_ENDPOINT}/track/`;
    try {
      const response = await fetch(url, { method: 'GET', cache: 'no-cache' });
      if (response.ok) {
        const results = await response.json();
        setTracks(results.data);
      } else {
        toast.error('Network response was not OK');
      }
    } catch (error) {
      toast.error(`Error: ${error}`);
    }
  };

  useEffect(() => {
    fetchTracks();
  }, []);

  const changeField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const startEdit = track => {
    setEditingId(track.id);
    setForm({
      ...EMPTY_FORM,
      ...track,
      goal_start_date: track.goal_start_date ? track.goal_start_date.slice(0, 10) : '',
      goal_target_date: track.goal_target_date ? track.goal_target_date.slice(0, 10) : '',
    });
  };

  const saveTrack = async event => {
    event.preventDefault();
    setIsSaving(true);
    const url = editingId
      ? `${REST_ENDPOINT}/track/${editingId}`
      : `${REST_ENDPOINT}/track/`;
    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        cache: 'no-cache',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        toast.success(editingId ? 'Track updated' : 'Track created');
        resetForm();
        await fetchTracks();
      } else {
        toast.error('Save failed');
      }
    } catch (error) {
      toast.error(`Error: ${error}`);
    }
    setIsSaving(false);
  };

  const deleteTrack = async id => {
    if (!window.confirm('You sure?')) {
      return;
    }
    try {
      const response = await fetch(`${REST_ENDPOINT}/track/${id}`, {
        method: 'DELETE',
        cache: 'no-cache',
      });
      if (response.ok) {
        toast(`Deleted ${id}`);
        if (editingId === id) {
          resetForm();
        }
        await fetchTracks();
      } else {
        throw new Error('Network response was not ok.');
      }
    } catch (error) {
      toast.error(`Error: ${error}`);
    }
  };

  const submitLabel = editingId ? 'Update' : 'Add';

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        {editingId ? `Edit Track #${editingId}` : 'Add Track'}
      </Text>
      <LogRecord tracks={tracks} />
      <form onSubmit={saveTrack}>
        <View style={styles.form}>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackName">Name</label>
            <input
              id="trackName"
              className="input-field"
              type="text"
              value={form.name}
              onChange={e => changeField('name', e.target.value)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackType">Type</label>
            <input
              id="trackType"
              className="input-field"
              type="text"
              value={form.type}
              onChange={e => changeField('type', e.target.value)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackIsDailyChain">Daily chain</label>
            <input
              id="trackIsDailyChain"
              type="checkbox"
              checked={form.is_daily_chain}
              onChange={e => changeField('is_daily_chain', e.target.checked)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackIsWeeklyChain">Weekly chain</label>
            <input
              id="trackIsWeeklyChain"
              type="checkbox"
              checked={form.is_weekly_chain}
              onChange={e => changeField('is_weekly_chain', e.target.checked)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackShortcode">Shortcode</label>
            <input
              id="trackShortcode"
              className="input-field"
              type="text"
              value={form.shortcode}
              onChange={e => changeField('shortcode', e.target.value)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackPoints">Points</label>
            <input
              id="trackPoints"
              className="input-field"
              type="number"
              value={form.points}
              onChange={e => changeField('points', e.target.value)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackGoalValue">Goal value</label>
            <input
              id="trackGoalValue"
              className="input-field"
              type="number"
              value={form.goal_value}
              onChange={e => changeField('goal_value', e.target.value)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackGoalStartDate">Goal start date</label>
            <input
              id="trackGoalStartDate"
              className="input-field"
              type="date"
              value={form.goal_start_date}
              onChange={e => changeField('goal_start_date', e.target.value)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackGoalTargetDate">Goal target date</label>
            <input
              id="trackGoalTargetDate"
              className="input-field"
              type="date"
              value={form.goal_target_date}
              onChange={e => changeField('goal_target_date', e.target.value)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackAveragePeriod">Average period</label>
            <input
              id="trackAveragePeriod"
              className="input-field"
              type="text"
              maxLength={3}
              value={form.average_period}
              onChange={e => changeField('average_period', e.target.value)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackIsArchived">Archived</label>
            <input
              id="trackIsArchived"
              type="checkbox"
              checked={form.is_archived}
              onChange={e => changeField('is_archived', e.target.checked)}
            />
          </View>
          <View style={styles.field}>
            {/* eslint-disable-next-line  */}
            <label htmlFor="trackAverageOverTime">Average over time</label>
            <input
              id="trackAverageOverTime"
              type="checkbox"
              checked={form.average_over_time}
              onChange={e => changeField('average_over_time', e.target.checked)}
            />
          </View>
        </View>
        <View style={styles.field}>
          <button
            type="submit"
            disabled={isSaving}
            className="action-button green-button"
          >
            {isSaving ? 'Saving...' : submitLabel}
          </button>
          {editingId && (
            <button
              type="button"
              className="action-button destructive-button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </View>
      </form>

      <View>
        <View style={styles.row}>
          <Text style={styles.cell}>ID</Text>
          <Text style={styles.cell}>Name</Text>
          <Text style={styles.cell}>Type</Text>
          <Text style={styles.cell}>Daily chain</Text>
          <Text style={styles.cell}>Weekly chain</Text>
          <Text style={styles.cell}>Shortcode</Text>
          <Text style={styles.cell}>Points</Text>
          <Text style={styles.cell}>Goal value</Text>
          <Text style={styles.cell}>Goal start date</Text>
          <Text style={styles.cell}>Goal target date</Text>
          <Text style={styles.cell}>Avg period</Text>
          <Text style={styles.cell}>Archived</Text>
          <Text style={styles.cell}>Avg over time</Text>
          <Text style={styles.cell}>Actions</Text>
        </View>
        {tracks.map(track => (
          <View style={styles.row} key={track.id}>
            <Text style={styles.cell}>{track.id}</Text>
            <Text style={styles.cell}>{track.name}</Text>
            <Text style={styles.cell}>{track.type}</Text>
            <Text style={styles.cell}>{track.is_daily_chain ? 'Yes' : 'No'}</Text>
            <Text style={styles.cell}>{track.is_weekly_chain ? 'Yes' : 'No'}</Text>
            <Text style={styles.cell}>{track.shortcode}</Text>
            <Text style={styles.cell}>{track.points}</Text>
            <Text style={styles.cell}>{track.goal_value}</Text>
            <Text style={styles.cell}>{track.goal_start_date}</Text>
            <Text style={styles.cell}>{track.goal_target_date}</Text>
            <Text style={styles.cell}>{track.average_period}</Text>
            <Text style={styles.cell}>{track.is_archived ? 'Yes' : 'No'}</Text>
            <Text style={styles.cell}>{track.average_over_time ? 'Yes' : 'No'}</Text>
            <View style={styles.cell}>
              <button
                type="button"
                className="action-button blue-button"
                onClick={() => startEdit(track)}
              >
                Edit
              </button>
              <button
                type="button"
                className="action-button destructive-button"
                onClick={() => deleteTrack(track.id)}
              >
                Delete
              </button>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default TrackManager;
