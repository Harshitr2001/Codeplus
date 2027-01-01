/** The only shape in which a user leaves the API. */
export const serializeUser = user => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  pendingEmail: user.pendingEmail,
  role: user.role,
  verified: user.verified,
  department: user.department,
  wantedTobeFaculty: user.wantedTobeFaculty,
  avatar: { url: user.avatar?.url },
  subscription: { status: user.subscription?.status },
  createdAt: user.createdAt,
});

/** Expects playlist.course to be populated. Courses deleted in the meantime are left out. */
export const serializeProfile = user => ({
  ...serializeUser(user),
  playlist: user.playlist
    .filter(item => item.course)
    .map(({ course }) => ({
      course: course._id,
      title: course.title,
      poster: course.poster.url,
    })),
});
