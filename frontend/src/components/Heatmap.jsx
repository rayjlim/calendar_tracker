import React, { cloneElement, useEffect, useState } from 'react';

import {
  AppRegistry,
  StyleSheet,
  View,
  Text,
  Switch,
  // eslint-disable-next-line import/no-unresolved
} from 'react-native';
import CalendarHeatmap from 'react-calendar-heatmap';

import { REST_ENDPOINT } from '../constants';

import 'react-calendar-heatmap/dist/styles.css';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

// Parse dates locally. The heatmap floors elapsed 24-hour periods from the
// grid's first midnight, so use noon for values to allow for daylight saving.
const toLocalDate = value => {
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate(), 12);
  }
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day, 12);
};

const Heatmap = () => {
  const today = new Date();
  const currentYear = String(today.getFullYear());
  const [showSection, setShowSection] = useState(true);
  const [yearLogs, setYearLogs] = useState([]);
  const [yearsList, setYearsList] = useState([]);
  const [yearForReport, setYearForReport] = useState(currentYear);

  // The API only returns years that already have records.
  const yearOptions = [...new Set([currentYear, ...yearsList.map(String)])];
  const yearNumber = Number(yearForReport);
  // The grid begins on the Sunday of the week containing January 1st.
  const gridBase = new Date(yearNumber, 0, 1 - new Date(yearNumber, 0, 1).getDay());
  const todayIndex = Math.round(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()) - gridBase)
      / MILLISECONDS_PER_DAY,
  );

  const styles = StyleSheet.create({
    appContainer: {
      flex: 1,
    },
  });

  const getHeatmapData = () => {
    console.log(REST_ENDPOINT);
    (async () => {
      const url = `${REST_ENDPOINT}/yearLogs/?year=${yearForReport}&goalId=1`;
      try {
        const response = await fetch(url, {
          method: 'GET', // *GET, POST, PUT, DELETE, etc.
          cache: 'no-cache',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const results = await response.json();

          const countResults = results.map(x => ({
            date: toLocalDate(x.date),
            count: 2,
          }));

          const currentDate = toLocalDate(today);
          while (currentDate.getFullYear() === yearNumber) {
            countResults.push({ date: new Date(currentDate), count: 4 });
            currentDate.setDate(currentDate.getDate() + 1);
          }

          setYearLogs([...countResults]);
        } else {
          console.log('Network response was not ok.');
        }
      } catch (error) {
        alert(`Error: ${error}`);
      }
    })();
  };
  const getYearsData = () => {
    (async () => {
      const url = `${REST_ENDPOINT}/years/?goalId=1`;
      try {
        const response = await fetch(url, {
          method: 'GET', // *GET, POST, PUT, DELETE, etc.
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const results = await response.json();
          setYearsList([...results.data]);
        } else {
          console.log('Network response was not ok.');
        }
      } catch (error) {
        alert(`Error: ${error}`);
      }
    })();
  };
  const trigger = value => {
    setShowSection(value);
    getHeatmapData();
  };

  useEffect(() => {
    if (showSection) {
      getHeatmapData();
    }
    if (!yearsList.length) {
      getYearsData();
    }
  }, [yearForReport]);

  return (
    <View style={styles.appContainer}>
      <View>
        <Text>Show Heatmap</Text>
        <Switch
          onValueChange={value => trigger(value)}
          value={showSection}
        />
        {showSection && (
          <>
            <select
              value={yearForReport}
              onChange={e => {
                setYearForReport(e.target.value);
              }}
            >
              {yearOptions.map(year => (
                <option value={year} key={year}>
                  {year}
                </option>
              ))}
            </select>
            {/* react-calendar-heatmap excludes startDate, so start just before January 1. */}
            <CalendarHeatmap
              startDate={new Date(yearNumber, 0, 0)}
              endDate={new Date(yearNumber, 11, 31)}
              values={yearLogs}
              onClick={value => alert(value.date)}
              classForValue={value => {
                if (!value) {
                  return 'color-empty';
                }
                return `color-github-${value.count}`;
              }}
              transformDayElement={(element, value, index) => {
                if (index === todayIndex) {
                  return cloneElement(element, { style: { fill: 'blue' } });
                }
                if (index > todayIndex) {
                  return cloneElement(element, { style: { fill: 'orange' } });
                }
                return element;
              }}
            />
          </>
        )}
      </View>
    </View>
  );
};

AppRegistry.registerComponent('App', () => Heatmap);

export default Heatmap;
