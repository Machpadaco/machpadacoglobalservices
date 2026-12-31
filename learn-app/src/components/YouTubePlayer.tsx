type YouTubePlayerProps = {
  videoId: string | null;
  title: string;
};

function YouTubePlayer({ videoId, title }: YouTubePlayerProps) {
  if (videoId === null) {
    return (
      <div className="learn-video-placeholder">
        <strong>Video coming soon</strong>
        <p>Unlisted YouTube video will play here inside Machpadaco. No link is given to students.</p>
      </div>
    );
  }

  const embedUrl: string =
    `https://www.youtube-nocookie.com/embed/${videoId}` +
    `?rel=0&playsinline=1&iv_load_policy=3`;

  return (
    <div className="learn-video-wrap">
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

export default YouTubePlayer;