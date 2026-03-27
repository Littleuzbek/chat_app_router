import classes from './Loader.module.css'

export default function Loader() {
  return (
    <div className={classes.loader}>
        <div className={classes.spinner}><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div></div>
    </div>
  )
}
