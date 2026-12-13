import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
export default [...nextVitals,...nextTs,{ignores:['.next/**','next-env.d.ts']},{rules:{'react-hooks/set-state-in-effect':'warn','react-hooks/exhaustive-deps':'warn'}}];
