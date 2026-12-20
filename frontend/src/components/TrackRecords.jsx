import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  // eslint-disable-next-line import/no-unresolved
} from 'react-native';
import { toast } from 'react-toastify';
import PropTypes from 'prop-types';

import { REST_ENDPOINT } from '../constants';
import '../styles/recordForm.css';
import 'react-toastify/dist/ReactToastify.css';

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
});

const TrackRecords = ({ track, onBack }) => {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    (async () => {
      const url = `${REST_ENDPOINT}/track/${track.id}/records`;
      try {
        const response = await fetch(url, { method: 'GET', cache: 'no-cache' });
        if (response.ok) {
          const results = await response.json();
          setRecords(results.records);
        } else {
          toast.error('Network response was not OK');
        }
      } catch (error) {
        toast.error(`Error: ${error}`);
      }
    })();
  }, [track.id]);

  return (
    <View style={styles.container}>
      <button type="button" className="action-button" onClick={onBack}>
        Back
      </button>
      <Text style={styles.heading}>
        {track.name}
        {' records'}
      </Text>
      <View>
        <View style={styles.row}>
          <Text style={styles.cell}>ID</Text>
          <Text style={styles.cell}>Date</Text>
          <Text style={styles.cell}>Count</Text>
          <Text style={styles.cell}>Comment</Text>
        </View>
        {records.map(record => (
          <View style={styles.row} key={record.id}>
            <Text style={styles.cell}>{record.id}</Text>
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
  }).isRequired,
  onBack: PropTypes.func.isRequired,
};

export default TrackRecords;
