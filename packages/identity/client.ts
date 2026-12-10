// Community identity client; pass an authenticated Supabase JS client.
// Never pass a service-role key to the browser.
type Reply<T>={data:T|null;error:{message:string}|null};
type Role='admin'|'member'|'restricted';
type Service='finance'|'activity'|'education'|'health'|'home'|'vault';
type Access='none'|'read'|'write';
type Client={rpc:(name:string,args:Record<string,unknown>)=>PromiseLike<Reply<unknown>>};
export function familyIdentity(client:Client){
 async function rpc<T>(name:string,args:Record<string,unknown>):Promise<T>{
  const {data,error}=await client.rpc(name,args);
  if(error)throw new Error(error.message);
  return data as T;
 }
 return {
  createFamily:(name:string,displayName:string)=>rpc<string>('create_family',{p_name:name,p_display_name:displayName}),
  invite:(familyId:string,email:string,role:'member'|'restricted'='member')=>rpc<string>('invite_family_member',{p_family_id:familyId,p_email:email,p_role:role}),
  accept:(invitationId:string,displayName:string)=>rpc<string>('accept_family_invitation',{p_invitation_id:invitationId,p_display_name:displayName}),
  revoke:(invitationId:string)=>rpc<void>('revoke_family_invitation',{p_invitation_id:invitationId}),
  setRole:(familyId:string,userId:string,role:Role)=>rpc<void>('set_family_member_role',{p_family_id:familyId,p_user_id:userId,p_role:role}),
  setPermission:(familyId:string,userId:string,service:Service,access:Access)=>rpc<void>('set_service_permission',{p_family_id:familyId,p_user_id:userId,p_service:service,p_access:access}),
  access:(familyId:string,service:Service)=>rpc<Access|null>('family_service_access',{p_family_id:familyId,p_service:service})
 };
}
