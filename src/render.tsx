import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App } from './App'
export { meta,pages,origin } from './shared/metadata'
export function render(path:string){return renderToString(<StaticRouter location={path}><App/></StaticRouter>)}
