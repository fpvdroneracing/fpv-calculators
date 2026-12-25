# Security

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use "Report a vulnerability" on the Security tab of this repository (GitHub private vulnerability reporting). If that is not available, use the contact form at <https://fpvdrone.racing/contact>.

Include the affected file and version, what an attacker could do and steps to reproduce.

## Scope

The core package is a set of pure functions. It has no runtime dependencies, does not read files or environment variables, does not use the network and has no install scripts. Relevant reports: a crash or hang on some input, a result of NaN or Infinity, a way past the input checks.

The repository contains no secrets and none are needed to build, test or run it.
