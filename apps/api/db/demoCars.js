// The demo cars (development only). Everything here is invented. The pictures are drawn, in
// db/pictures: "sedan-white" means sedan-white-side.jpg, -front, -rear and -wheel.
// branch: 1, 2 or 3. price in rupees. A car without a picture has no listing photos.
export const DEMO_CARS = [
  {
    branch: 1,
    car: ['Toyota', 'Corolla GLi', 2019, 62000, 'petrol', 'manual', 'Silver'],
    plate: 'LEA-19-4521',
    status: 'ready_for_sale',
    price: 4450000,
    picture: 'sedan-silver',
    description: 'One owner from new. Service book is complete. New front tyres.',
  },
  {
    branch: 1,
    car: ['Suzuki', 'Cultus VXL', 2021, 38500, 'petrol', 'manual', 'White'],
    plate: 'RIZ-21-118',
    status: 'ready_for_sale',
    price: 3050000,
    picture: 'hatch-white',
    description: 'City car with low fuel use. Factory air conditioning and power steering.',
  },
  {
    branch: 1,
    car: ['Honda', 'Civic Oriel', 2018, 81000, 'petrol', 'automatic', 'Black'],
    plate: 'ICT-18-907',
    status: 'ready_for_sale',
    price: 5900000,
    picture: 'sedan-black',
    description: 'Sunroof, cruise control and a reverse camera. Driven on motorways.',
  },
  {
    branch: 1,
    car: ['Kia', 'Sportage AWD', 2021, 47000, 'petrol', 'automatic', 'White'],
    plate: 'LEB-21-3390',
    status: 'ready_for_sale',
    price: 8350000,
    picture: 'suv-white',
    description: 'All-wheel drive with a panoramic roof. Both keys are with the car.',
  },
  {
    branch: 2,
    car: ['Suzuki', 'Alto VXR', 2022, 24000, 'petrol', 'manual', 'Red'],
    plate: 'RIA-22-640',
    status: 'ready_for_sale',
    price: 2420000,
    picture: 'hatch-red',
    description: 'A first family car. Very light to drive and to park.',
  },
  {
    branch: 2,
    car: ['Honda', 'City Aspire', 2017, 96000, 'petrol', 'automatic', 'White'],
    plate: 'RIM-17-2204',
    status: 'ready_for_sale',
    price: 3480000,
    picture: 'sedan-white',
    description: 'Regular oil changes every 5,000 km, with receipts.',
  },
  {
    branch: 2,
    car: ['Toyota', 'Fortuner Sigma', 2019, 88000, 'diesel', 'automatic', 'Black'],
    plate: 'ICT-19-777',
    status: 'ready_for_sale',
    price: 14900000,
    picture: 'suv-black',
    description: 'Seven seats and a strong diesel engine. Used for family trips to the north.',
  },
  {
    branch: 3,
    car: ['Toyota', 'Aqua S', 2016, 104000, 'hybrid', 'automatic', 'Blue'],
    plate: 'ICT-20-515',
    status: 'ready_for_sale',
    price: 3890000,
    picture: 'hatch-blue',
    description: 'Hybrid battery tested at the inspection. Imported in 2020.',
  },
  {
    branch: 3,
    car: ['Hyundai', 'Elantra GLS', 2022, 31000, 'petrol', 'automatic', 'Grey'],
    plate: 'ICT-22-861',
    status: 'ready_for_sale',
    price: 6250000,
    picture: 'sedan-grey',
    description: 'Dealer maintained. Rear seats look unused.',
  },
  {
    branch: 3,
    car: ['Honda', 'BR-V S', 2018, 72500, 'petrol', 'automatic', 'Green'],
    plate: 'RIN-18-433',
    status: 'ready_for_sale',
    price: 4780000,
    picture: 'suv-green',
    description: 'Seven seats in a compact car. New battery in 2026.',
  },
  {
    branch: 1,
    car: ['Suzuki', 'Swift GL', 2020, 55000, 'petrol', 'manual', 'White'],
    plate: 'LEC-20-872',
    status: 'reconditioning',
    price: 3350000,
  },
  {
    branch: 2,
    car: ['Toyota', 'Yaris ATIV', 2021, 43000, 'petrol', 'automatic', 'Silver'],
    plate: 'RIB-21-1290',
    status: 'reconditioning',
    price: 4650000,
  },
  {
    branch: 1,
    car: ['Suzuki', 'Wagon R VXL', 2019, 67000, 'petrol', 'manual', 'Grey'],
    plate: 'LEF-19-305',
    status: 'received',
  },
  {
    branch: 2,
    car: ['Honda', 'Vezel Z', 2015, 118000, 'hybrid', 'automatic', 'White'],
    plate: 'ICT-19-246',
    status: 'received',
  },
  {
    branch: 1,
    car: ['Toyota', 'Corolla XLi', 2016, 132000, 'cng', 'manual', 'White'],
    plate: 'LEG-16-5518',
    status: 'under_inspection',
  },
  {
    branch: 2,
    car: ['Daihatsu', 'Mira ES', 2014, 141000, 'petrol', 'automatic', 'Silver'],
    plate: 'RIC-18-060',
    status: 'rejected',
  },
];

// The answers of an approved demo inspection that are not Good. The place in the checklist starts
// at 0, and every third car gets the same list.
export const DEMO_FINDINGS = [
  {
    damageNotes: 'Small scratch on the rear bumper. Left front door repainted.',
    findings: {
      1: ['fair', 'Left front door repainted.'],
      4: ['fair', 'Rear tyres have about half of their life left.'],
      23: ['poor', 'Rear speaker on the right does not work.'],
    },
  },
  {
    damageNotes: 'Stone chips on the front edge of the bonnet. No repaint found.',
    findings: {
      0: ['fair', 'Stone chips on the bonnet.'],
      16: ['poor', 'Wheels need alignment.'],
    },
  },
  {
    damageNotes: 'No damage found. Original paint on every panel.',
    findings: { 9: ['fair', 'Belt is worn, change it at the next service.'] },
  },
];
