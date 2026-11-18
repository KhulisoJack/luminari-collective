import ts from 'typescript-eslint'
export default ts.config({ignores:['dist/**','.render/**','node_modules/**']},...ts.configs.recommended)
