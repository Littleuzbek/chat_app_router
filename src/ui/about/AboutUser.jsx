export default function AboutUser({ aboutValue }) {
  return (
    <>
      <div>
        <p>Name</p>
        <p>{aboutValue?.displayName || "..."}</p>
      </div>
      <div>
        <p>Username</p>
        <p>{aboutValue?.username || "..."}</p>
      </div>
      <div>
        <p>About</p>
        <p>{aboutValue?.about || "..."}</p>
      </div>
    </>
  );
}
