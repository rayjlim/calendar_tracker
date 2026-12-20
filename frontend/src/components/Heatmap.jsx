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

// Parse a value (Date or "YYYY-MM-DD" string) into a local-midnight Date.
// react-calendar-heatmap parses strings with `new Date(...)`, which treats
// them as UTC and shifts every cell by a day in non-UTC timezones.
const toLocalDate = value => {
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
};

const Heatmap = () => {
  const [showSection, setShowSection] = useState(true);
  const [yearLogs, setYearLogs] = useState([]);
  const [yearsList, setYearsList] = useState([]);
  const [yearForReport, setYearForReport] = useState('2025');

  const yearNumber = Number(yearForReport);
  // The grid begins on the Sunday of the week containing January 1st.
  const gridBase = new Date(yearNumber, 0, 1 - new Date(yearNumber, 0, 1).getDay());
  const today = new Date();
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

          if (yearForReport === '2025') {
            const endOfYear = new Date(yearNumber, 11, 31); // December 31st
            let currentDate = toLocalDate(new Date());

            while (currentDate <= endOfYear) {
              countResults.push({
                date: new Date(currentDate),
                count: 4, // Customize the value if needed
              });
              currentDate = new Date(currentDate);
              currentDate.setDate(currentDate.getDate() + 1);
              // Increment by 1 day
            }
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
              onChange={e => {
                setYearForReport(e.target.value);
              }}
            >
              {yearsList.map(year => (
                <option value={year} key={year}>
                  {year}
                </option>
              ))}
            </select>
            <CalendarHeatmap
              startDate={new Date(yearNumber, 0, 1)}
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
