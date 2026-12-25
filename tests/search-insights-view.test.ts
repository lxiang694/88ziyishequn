import test from 'node:test'
import assert from 'node:assert/strict'
import { twDay, validPeriod, previousPeriod, daysInPeriod, ratio, percent, summaryOf, dayRows, rankTerms, stateOf, sourceCounts, presetPeriod, presets, comparisonLabel, type SearchRow } from '../lib/searchInsightsView'

const now=Date.parse('2026-12-25T06:48:00Z')
const make=(values:Partial<SearchRow>):SearchRow=>({day:null,term:null,hits:null,misses:null,visits:null,users:null,hot:null,lost:null,...values})
test('Taiwan midnight and date presets are not based on UTC date',()=>{
  const midnight=Date.parse('2026-12-31T16:05:00Z')
  assert.equal(twDay(0,midnight),'2027-01-01')
  assert.deepEqual(presetPeriod(presets[0],midnight),{lo:'2027-01-01',hi:'2027-01-01'})
  assert.deepEqual(presetPeriod(presets[1],midnight),{lo:'2026-12-31',hi:'2026-12-31'})
  assert.deepEqual(presetPeriod(presets[2],midnight),{lo:'2026-12-26',hi:'2027-01-01'})
})
test('previous period uses the same number of complete calendar days',()=>{
  assert.deepEqual(previousPeriod({lo:'2026-12-25',hi:'2026-12-25'},now),{lo:'2026-12-24',hi:'2026-12-24'})
  const range={lo:'2026-12-19',hi:'2026-12-25'}
  const prev=previousPeriod(range,now)!
  assert.deepEqual(prev,{lo:'2026-12-12',hi:'2026-12-18'})
  assert.equal(daysInPeriod(prev),daysInPeriod(range))
  assert.equal(comparisonLabel({lo:'2026-12-25',hi:'2026-12-25'},now),'昨日全天')
})
test('invalid dates, future dates, >90 days and comparisons beyond retention are rejected',()=>{
  for(const p of [{lo:'2026-02-30',hi:'2026-03-01'},{lo:'2026-12-25',hi:'2026-12-24'},{lo:'2026-12-25',hi:'2026-12-26'},{lo:'2026-09-01',hi:'2026-12-25'}])assert.equal(validPeriod(p,now),false)
  assert.equal(previousPeriod({lo:'2026-10-01',hi:'2026-11-01'},now),null)
})
test('zero denominator is unavailable, real zero hits are not missing data',()=>{
  assert.equal(percent(5,26),'19.2%')
  assert.equal(percent(4,24),'16.7%')
  assert.equal(percent(null,16),'0.0%')
  assert.equal(percent(0,0),'—')
  assert.equal(ratio(0,0),null)
})
test('counts reflect the report aggregate and separate daily and term rows',()=>{
  const summary=make({hits:24,visits:26,users:5,hot:2,misses:4})
  const dates=[make({day:'2026-12-24',hits:24}),make({day:'2026-12-23',hits:2})]
  const terms=[make({term:'魚油',hits:10,misses:0}),make({term:'維他命',hits:5,misses:4,lost:2}),make({term:'枕頭',hits:3,misses:1,lost:1})]
  const rows=[...dates,...terms,summary]
  assert.equal(summaryOf(rows),summary)
  assert.deepEqual(dayRows(rows).map(r=>r.day),['2026-12-23','2026-12-24'])
  assert.deepEqual(rankTerms(rows).map(r=>r.term),['魚油','維他命','枕頭'])
  assert.deepEqual(rankTerms(rows,true).map(r=>r.term),['維他命','枕頭'])
  assert.deepEqual(sourceCounts(summary),{typed:22,hot:2,typedPercent:22*100/24,hotPercent:2*100/24})
  assert.equal(stateOf(), 'pending')
  assert.equal(stateOf({term:'枕頭',products:[1],state:'done'}),'done')
  assert.equal(stateOf({term:'維他命',products:[],state:'ignored'}),'ignored')
})
