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
import TrackRecords from './TrackRecords';
import '../styles/recordForm.css';
import 'react-toastify/dist/ReactToastify.css';

const EditIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
  </svg>
);

const DeleteIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
  </svg>
);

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
    minWidth: 0,
    padding: '0 .25rem',
  },
  nameCell: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    flex: 2,
    minWidth: '25%',
    gap: '.25rem',
  },
});

const TrackManager = () => {
  const [tracks, setTracks] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(null);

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

  if (selectedTrack) {
    return (
      <TrackRecords
        track={selectedTrack}
        onBack={() => setSelectedTrack(null)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <LogRecord tracks={tracks} onViewReport={setSelectedTrack} />
      <View>
        <Text style={styles.heading}>
          Tracks
        </Text>
        <View style={styles.row}>
          <Text style={[styles.cell, styles.nameCell]}>Name</Text>
          <Text style={styles.cell}>Daily chain</Text>
          <Text style={styles.cell}>Weekly chain</Text>
          <Text style={styles.cell}>Archived</Text>
          <Text style={styles.cell}>Actions</Text>
        </View>
        {tracks.map(track => (
          <View style={styles.row} key={track.id}>
            <View style={[styles.cell, styles.nameCell]}>
              <button
                type="button"
                className="link-button"
                onClick={() => setSelectedTrack(track)}
              >
                {track.name}
              </button>
              <button
                type="button"
                className="icon-button"
                title="Edit track"
                aria-label="Edit track"
                onClick={() => startEdit(track)}
              >
                <EditIcon />
              </button>
            </View>
            <Text style={styles.cell}>{track.is_daily_chain ? 'Yes' : 'No'}</Text>
            <Text style={styles.cell}>{track.is_weekly_chain ? 'Yes' : 'No'}</Text>
            <Text style={styles.cell}>{track.is_archived ? 'Yes' : 'No'}</Text>
            <View style={styles.cell}>
              <button
                type="button"
                className="icon-button delete-icon"
                title="Delete track"
                aria-label="Delete track"
                onClick={() => deleteTrack(track.id)}
              >
                <DeleteIcon />
              </button>
            </View>
          </View>
        ))}
      </View>
      <Text style={styles.heading}>
        {editingId ? `Edit Track #${form.name}` : 'Add Track'}
      </Text>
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
    </View>
  );
};

export default TrackManager;
