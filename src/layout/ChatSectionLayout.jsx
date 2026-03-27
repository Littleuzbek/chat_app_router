import { Outlet } from 'react-router'
import classes from './RootLayout.module.css'

export default function ChatSectionLayout() {
  return (
    <div className={classes.noChats}>
        <Outlet />
    </div>
  )
}
