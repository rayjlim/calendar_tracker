import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  // eslint-disable-next-line import/no-unresolved
} from 'react-native';
import { toast } from 'react-toastify';
import PropTypes from 'prop-types';

import { REST_ENDPOINT } from '../constants';

const todayString = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

const styles = StyleSheet.create({
  section: {
    paddingBottom: '.75rem',
    marginBottom: '.75rem',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
  },
  heading: {
    fontSize: '1.2rem',
    fontWeight: '600',
    marginBottom: '.5rem',
  },
  subheading: {
    fontWeight: '600',
    marginBottom: '.25rem',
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
  actions: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
});

const LogRecord = ({ tracks, onViewReport }) => {
  const [date, setDate] = useState(todayString());
  const [comments, setComments] = useState({});
  const [savingId, setSavingId] = useState(null);

  const nonArchivedTracks = tracks.filter(track => !track.is_archived);

  const getComment = trackId => comments[trackId] || '';

  const changeComment = (trackId, value) => {
    setComments(prev => ({ ...prev, [trackId]: value }));
  };

  const submitRecord = async (event, trackId) => {
    event.preventDefault();
    const { submitter } = event.nativeEvent;
    const count = submitter ? Number(submitter.value) : 1;
    setSavingId(trackId);
    try {
      const response = await fetch(`${REST_ENDPOINT}/record/`, {
        method: 'POST',
        cache: 'no-cache',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalId: trackId,
          date,
          count,
          comment: getComment(trackId),
        }),
      });
      if (response.ok) {
        toast.success('Record logged');
        setComments(prev => ({ ...prev, [trackId]: '' }));
      } else {
        toast.error('Save failed');
      }
    } catch (error) {
      toast.error(`Error: ${error}`);
    }
    setSavingId(null);
  };

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Log a Record</Text>
      <View style={styles.field}>
        {/* eslint-disable-next-line  */}
        <label htmlFor="recordDate">Date</label>
        <input
          id="recordDate"
          className="input-field"
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
        />
      </View>
      <Text style={styles.subheading}>Active tracks</Text>
      {nonArchivedTracks.length === 0 && (
        <Text style={styles.cell}>No active tracks.</Text>
      )}
      {nonArchivedTracks.map(track => (
        <form key={track.id} onSubmit={e => submitRecord(e, track.id)}>
          <View style={styles.row}>
            <View style={styles.cell}>
              <button
                type="button"
                className="link-button"
                onClick={() => onViewReport(track)}
              >
                {track.name}
              </button>
            </View>
            <View style={styles.cell}>
              <input
                className="input-field"
                type="text"
                aria-label={`${track.name} comment`}
                value={getComment(track.id)}
                onChange={e => changeComment(track.id, e.target.value)}
              />
            </View>
            <View style={styles.actions}>
              <button
                type="submit"
                value="1"
                disabled={savingId === track.id}
                className="action-button green-button"
              >
                +1
              </button>
            </View>
          </View>
        </form>
      ))}
    </View>
  );
};

LogRecord.propTypes = {
  tracks: PropTypes.array.isRequired,
  onViewReport: PropTypes.func.isRequired,
};

export default LogRecord;
