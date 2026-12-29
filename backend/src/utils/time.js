export function validTimeZone(zone){try{new Intl.DateTimeFormat('en-US',{timeZone:zone});return true;}catch{return false;}}
export function isPublished(event,now=new Date()){return new Date(event.publishAt)<=now;}
