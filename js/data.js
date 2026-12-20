/* Shared sample data (Dataverse tables in the real build) */
window.D={
  tasks:[
    {id:'MSD-2026-0142',t:'Market study — PET bottle line expansion',type:'Market study',client:'Najd Polymers',owner:'sara',stage:'Drafting',due:'2026-12-22',pri:'High',sla:'At risk',loan:'LN-88214'},
    {id:'MSD-2026-0139',t:'Technical study — cold-rolled steel mill',type:'Technical study',client:'Al-Rashid Steel',owner:'omar',stage:'TL review',due:'2026-12-24',pri:'High',sla:'On track',loan:'LN-88190'},
    {id:'PSD-2026-0077',t:'Financial study — dairy capacity upgrade',type:'Financial study',client:'Qassim Dairy',owner:'noura',stage:'Drafting',due:'2026-12-19',pri:'Medium',sla:'Overdue',loan:'LN-87955'},
    {id:'MSD-2026-0145',t:'FMR — float glass furnace',type:'FMR',client:'Eastern Glass Co.',owner:'sara',stage:'Assigned',due:'2027-01-06',pri:'Medium',sla:'On track',loan:'LN-88302'},
    {id:'PSD-2026-0081',t:'Market study — sterile injectables plant',type:'Market study',client:'Gulf Pharma',owner:'reem',stage:'DM approval',due:'2026-12-23',pri:'High',sla:'On track',loan:'LN-88011'},
    {id:'MSD-2026-0131',t:'Technical study — corrugated packaging line',type:'Technical study',client:'Red Sea Packaging',owner:'omar',stage:'Returned',due:'2026-12-21',pri:'Low',sla:'At risk',loan:'LN-87870'},
    {id:'PSD-2026-0084',t:'Financial study — HV cable extrusion',type:'Financial study',client:'Riyadh Cables',owner:'noura',stage:'TL review',due:'2026-12-30',pri:'Medium',sla:'On track',loan:'LN-88120'},
    {id:'MSD-2026-0148',t:'Market study — frozen bakery products',type:'Market study',client:'Tabuk Food Industries',owner:'reem',stage:'Assigned',due:'2027-01-12',pri:'Low',sla:'On track',loan:'LN-88341'},
    {id:'MSD-2026-0136',t:'FMR — aluminium profiles plant',type:'FMR',client:'Al-Rashid Steel',owner:'sara',stage:'Approved',due:'2026-12-15',pri:'Medium',sla:'Met',loan:'LN-87612'},
    {id:'PSD-2026-0079',t:'Technical study — solar glass coating',type:'Technical study',client:'Eastern Glass Co.',owner:'omar',stage:'Drafting',due:'2026-12-28',pri:'High',sla:'On track',loan:'LN-88077'}
  ],
  stages:['Assigned','Drafting','TL review','DM approval','Approved'],
  slaBadge:s=>({'On track':'ok tint','At risk':'warn tint','Overdue':'bad tint','Met':'neutral tint'}[s]||'neutral tint'),
  priBadge:p=>({High:'bad tint',Medium:'warn tint',Low:'neutral tint'}[p]),
  stageBadge:s=>({Assigned:'neutral tint',Drafting:'info tint','TL review':'warn tint','DM approval':'warn tint',Approved:'ok tint',Returned:'bad tint'}[s]||'neutral tint')
};
