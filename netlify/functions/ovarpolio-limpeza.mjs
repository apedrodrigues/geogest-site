// Uma vez por dia apaga as salas paradas há mais de dois dias.
import { getStore } from '@netlify/blobs';
export default async()=>{const l=getStore({name:'ovarpolio-salas',consistency:'strong'});const{blobs}=await l.list();for(const b of blobs){const m=await l.getMetadata(b.key);if(!m||!(Date.now()-(m.metadata.t||0)<1728e5))await l.delete(b.key)}};
export const config={schedule:'@daily'};
