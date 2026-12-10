const resources = {
  "nmap": {
    "name": "Nmap Reference Guide",
    "url": "https://nmap.org/book/man.html"
  },
  "httpBasic": {
    "name": "RFC 7617 — HTTP Basic authentication",
    "url": "https://www.rfc-editor.org/info/rfc7617/"
  },
  "ftpProtocol": {
    "name": "RFC 959 — File Transfer Protocol",
    "url": "https://www.rfc-editor.org/info/rfc959/"
  },
  "ssManual": {
    "name": "ss(8) — Linux socket statistics",
    "url": "https://man7.org/linux/man-pages/man8/ss.8.html"
  },
  "netstatManual": {
    "name": "netstat(8) — Linux network statistics",
    "url": "https://man7.org/linux/man-pages/man8/netstat.8.html"
  },
  "sshManual": {
    "name": "OpenSSH client manual",
    "url": "https://man.openbsd.org/ssh"
  },
  "authDefense": {
    "name": "OWASP Authentication Cheat Sheet",
    "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html"
  }
};

const stages = [
  {
    "id": "reconnaissance",
    "title": "01 — Reconnaissance",
    "purpose": "Discover exposed ports and identify the services behind them.",
    "when": "Start with an authorized host. Discover its ports, then identify the services on the ports you found.",
    "references": [
      "nmap"
    ],
    "commands": [],
    "sections": [
      {
        "id": "nmap-checks",
        "title": "Nmap",
        "purpose": "Network discovery and service identification.",
        "commands": [
          {
            "id": "tcp-complet",
            "title": "Discover all TCP ports",
            "code": "nmap -p- -T4 --min-rate=2000 <local IP address>",
            "description": "Checks all TCP ports with faster timings and a requested minimum of 2,000 packets per second."
          },
          {
            "id": "nmap-services",
            "title": "Identify services and versions",
            "code": "nmap -sC -sV -p <port list> <local IP address>",
            "description": "Runs the default NSE scripts and version probes against the comma-separated ports you found."
          },
          {
            "id": "nmap-version-all",
            "title": "Investigate an unidentified service",
            "code": "nmap -sV --version-all -p <port> <local IP address>",
            "when": "Use when the first scan leaves a service unidentified.",
            "description": "Tries all version-detection probes on the selected port."
          },
          {
            "id": "workflow-udp",
            "title": "Check the 20 most common UDP ports",
            "code": "sudo nmap -sU --top-ports 20 <local IP address>",
            "when": "Use when the host is expected to expose UDP services.",
            "description": "Checks the 20 UDP ports ranked most common by Nmap."
          },
          {
            "id": "nmap-no-discovery",
            "title": "Scan a known host that does not answer discovery",
            "code": "nmap -Pn -n -sC -sV <local IP address>",
            "when": "Use when you have confirmed the test host is online.",
            "description": "Skips host discovery and DNS resolution, then runs default scripts and version checks."
          }
        ]
      },
      {
        "id": "nmap-advanced",
        "title": "Operating System Identification",
        "purpose": "Compare operating system fingerprints with the authorized host inventory.",
        "commands": [
          {
            "id": "nmap-os",
            "title": "Estimate the operating system",
            "code": "sudo nmap -O --osscan-guess <local IP address>",
            "when": "Use when you need to compare a network fingerprint with the host inventory.",
            "description": "Reports likely OS matches."
          }
        ]
      }
    ]
  },
  {
    "id": "ssh-ftp-clients",
    "title": "02 — Services",
    "purpose": "Connect with authorized credentials and interpret common protocol responses.",
    "when": "Use your own servers or designated training services. Prefer encrypted SSH/SFTP for sensitive transfers.",
    "references": [
      "sshManual",
      "ftpProtocol"
    ],
    "commands": [],
    "sections": [
      {
        "id": "ssh-service",
        "title": "SSH",
        "purpose": "Authorized SSH client usage and host identity verification.",
        "commands": [
          {
            "id": "ssh-client",
            "title": "Connect to an authorized SSH service",
            "code": "ssh -p <port> <user>@<host>",
            "description": "<user> is an account you are authorized to use; <host> is your server hostname or IP address. SSH normally uses TCP port 22; -p selects a non-default port. Omit -p when using the default port. A connection to the wrong port may time out or be refused. Verify the server host key before accepting it."
          },
          {
            "id": "ssh-host-key",
            "title": "Understand SSH host identity warnings",
            "code": "ssh-keygen -F <host>",
            "description": "-F searches known_hosts for the specified host. For a non-default port, use the known_hosts format [host]:port. Verify a new or changed host fingerprint with a trusted source; do not blindly accept unexpected keys."
          }
        ]
      },
      {
        "id": "ftp-client-commands",
        "title": "FTP",
        "purpose": "FTP client usage, directory navigation, approved transfers and protocol responses.",
        "commands": [
          {
            "id": "ftp-help",
            "title": "Consult FTP client help",
            "code": "man ftp",
            "description": "Client options vary. The observed client rejects ftp -h and advertises ftp -? instead. Inside an FTP session, help lists supported interactive commands."
          },
          {
            "id": "ftp-client",
            "title": "Open an authorized FTP session",
            "code": "ftp <host>",
            "description": "Connect to your FTP server with approved credentials. FTP control normally uses TCP port 21. Traditional FTP does not encrypt credentials or file contents; prefer SFTP or FTPS when appropriate."
          },
          {
            "id": "ftp-list",
            "title": "List remote files",
            "code": "ls",
            "description": "Lists files in the current remote directory."
          },
          {
            "id": "ftp-get",
            "title": "Download an authorized file",
            "code": "get <remote-file> [local-file]",
            "description": "<remote-file> is the approved source file; optional [local-file] specifies the destination filename on your computer. Only retrieve files you have permission to access."
          },
          {
            "id": "ftp-pwd",
            "title": "Show remote working directory",
            "code": "pwd",
            "description": "Prints the current remote directory."
          },
          {
            "id": "ftp-cd",
            "title": "Change remote directory",
            "code": "cd <remote-directory>",
            "description": "Changes the current directory on the FTP server."
          },
          {
            "id": "ftp-lcd",
            "title": "Change local directory",
            "code": "lcd <local-directory>",
            "description": "Changes the working directory on your own computer, used for local file transfers."
          },
          {
            "id": "ftp-exit",
            "title": "Close the FTP session",
            "code": "exit",
            "description": "Closes the client session when supported. quit or bye are common alternatives."
          },
          {
            "id": "ftp-reply-codes",
            "title": "Interpret FTP response codes",
            "code": "220 / 230 / 331 / 200 / 229 / 150 / 226 / 221 / 530 / 550",
            "description": "220 service ready; 230 logged in; 331 password required (does not prove an account exists); 200 command successful; 229 extended passive mode; 150 transfer starting; 226 transfer completed; 221 control connection closing; 530 not logged in; 550 requested file unavailable or access denied. Reply classes: 1xx preliminary, 2xx success, 3xx intermediate, 4xx temporary failure, 5xx permanent failure."
          }
        ]
      }
    ]
  },
  {
    "id": "login-authentication",
    "title": "03 — Authentication Testing",
    "purpose": "Recognize authentication mechanisms, audit signals and limitations of password testing tools.",
    "when": "Use only in isolated training labs or an explicitly approved authentication audit. Use synthetic accounts and respect lockout and request limits.",
    "references": [
      "httpBasic",
      "authDefense"
    ],
    "commands": [],
    "sections": [
      {
        "id": "hydra-overview",
        "title": "Hydra",
        "purpose": "Tool overview and installed-version help.",
        "commands": [
          {
            "id": "hydra-help",
            "title": "Hydra — built-in help",
            "code": "hydra -h",
            "description": "Displays installed-version help. Hydra is a protocol-aware password-audit tool; its configuration distinguishes account inputs, password inputs, service selection, port and stopping behavior. Review authorization and test constraints before any use."
          }
        ]
      },
      {
        "id": "medusa-overview",
        "title": "Medusa",
        "purpose": "Recognize module-based password auditing and concurrency risks.",
        "commands": [
          {
            "id": "medusa-help",
            "title": "Medusa — built-in help",
            "code": "man medusa",
            "description": "Consult the installed manual. Unlike Hydra, Medusa uses -h for a hostname, not help. -V (uppercase) displays the version; -v expects an argument. Medusa is a modular parallel login-audit tool. SSH, FTP and HTTP modules correspond to different authentication protocols. Configuration includes service selection, account inputs and concurrency; simultaneous attempts can trigger account lockouts and overload services."
          },
          {
            "id": "hydra-medusa-compare",
            "title": "Hydra vs Medusa",
            "code": "Hydra / Medusa",
            "description": "Both are network authentication audit tools. Hydra has broad protocol coverage and dedicated web form support; Medusa uses a modular concurrent architecture. Supported features vary by version. Neither tool can guarantee that reported credentials are valid without independent verification."
          }
        ]
      },
      {
        "id": "http-authentication",
        "title": "HTTP Authentication",
        "purpose": "HTTP Basic challenges and form-based authentication concepts.",
        "commands": [
          {
            "id": "http-basic-concept",
            "title": "HTTP Basic authentication",
            "code": "WWW-Authenticate: Basic",
            "description": "The server can challenge a client with HTTP 401 and a Basic realm. Credentials are Base64-encoded, not encrypted by Basic itself. TLS is required to protect credentials in transit.",
            "when": "Identify the authentication mechanism and check that HTTPS and access controls are correctly configured."
          },
          {
            "id": "http-form-concept",
            "title": "Hydra — http-post-form concept",
            "code": "http-post-form",
            "description": "Module associated with HTTP POST login forms. Form-based login differs from HTTP Basic: application fields, sessions and response behavior determine the authentication outcome. USER/PASS template markers represent account and password inputs; success and failure conditions are response classifications, not proof of authentication.",
            "when": "Understand how application-level authentication differs from protocol challenges; use controlled test accounts to validate the application."
          }
        ]
      },
      {
        "id": "result-interpretation",
        "title": "Result Interpretation",
        "purpose": "Recognize response codes, rate limits and false positives.",
        "commands": [
          {
            "id": "auth-result-validation",
            "title": "Authentication results and false positives",
            "code": "401 / 403 / 429 / 5xx",
            "description": "401 indicates missing or invalid authentication; 403 means access is refused; 429 indicates rate limiting; 5xx indicates a server error. A 200 or redirect alone does not establish a successful login. Generic errors, redirects, expired sessions and lockouts can make automated results unreliable. Confirm findings using a known test account, server logs and authorized application checks."
          }
        ]
      }
    ]
  },
  {
    "id": "local-listening-services",
    "title": "04 — Pivoting & Local Enumeration",
    "purpose": "Inspect listening sockets and service exposure on your own Linux host.",
    "when": "Use during local administration, hardening and authorized lab troubleshooting.",
    "references": [
      "ssManual",
      "netstatManual"
    ],
    "commands": [],
    "sections": [
      {
        "id": "network-interfaces",
        "title": "Network Interfaces",
        "purpose": "Inspect addresses and interface states on your own host.",
        "commands": [
          {
            "id": "local-ip-address",
            "title": "Inspect network interfaces and addresses",
            "code": "ip a",
            "description": "a is shorthand for address. Shows IPv4/IPv6 addresses, prefix lengths, interface flags and link state. lo is loopback; a tunnel interface such as tun0 can represent a VPN; a bridge interface can connect virtual network segments."
          },
          {
            "id": "local-ip-brief",
            "title": "Display a compact interface summary",
            "code": "ip -br a",
            "description": "-br selects brief output; a selects addresses. Useful for reading interface names, states and addresses. UNKNOWN does not necessarily mean a tunnel or loopback interface is unusable."
          }
        ]
      },
      {
        "id": "listening-ports",
        "title": "Listening Ports",
        "purpose": "Review locally listening sockets and their processes.",
        "commands": [
          {
            "id": "local-ss-listen",
            "title": "List local TCP and UDP sockets",
            "code": "ss -tuln",
            "description": "-t TCP, -u UDP, -l listening/unconnected sockets, -n numeric output. A modern alternative to netstat; TCP listeners appear as LISTEN, while UDP often appears as UNCONN. If ss is unavailable, netstat -tuln is a useful fallback."
          },
          {
            "id": "local-ss-processes",
            "title": "Identify processes behind local listeners",
            "code": "sudo ss -tulnp",
            "description": "sudo runs the command with elevated privileges; -p adds process information. Use on your own host to identify the services responsible for listening sockets."
          },
          {
            "id": "local-netstat-fallback",
            "title": "List local listening sockets without ss",
            "code": "netstat -tuln",
            "description": "-t TCP, -u UDP, -l listening sockets, -n numeric output. Use on systems without ss. Include the leading hyphen before options."
          },
          {
            "id": "local-netstat-listen",
            "title": "Inspect listening TCP services (legacy)",
            "code": "netstat -tulpn | grep LISTEN",
            "description": "-t TCP, -u UDP, -l listening sockets, -p PID/program, -n numeric addresses and ports. The pipe sends output to grep, which keeps LISTEN lines. This filter normally excludes UDP sockets; use ss for a complete local overview. Process details may require elevated privileges."
          }
        ]
      },
      {
        "id": "localhost",
        "title": "Localhost",
        "purpose": "Understand loopback addresses and local service exposure.",
        "commands": [
          {
            "id": "listen-addresses",
            "title": "Interpret listening addresses",
            "code": "127.0.0.1 / ::1 / 0.0.0.0 / [::]",
            "description": "127.0.0.1 and ::1 are IPv4 and IPv6 loopback addresses. 0.0.0.0 listens on all IPv4 interfaces; [::] (also displayed as :::PORT) is the IPv6 wildcard and may also accept IPv4 depending on socket configuration. localhost refers to the current host or network namespace, not necessarily your physical workstation. 127.0.0.0.1 is invalid IPv4 syntax; use 127.0.0.1. A specific address binds to that interface address. Firewall, NAT and WSL networking can affect actual reachability."
          },
          {
            "id": "local-nmap-check",
            "title": "Check services on your own loopback interface",
            "code": "nmap localhost",
            "description": "Scans the default set of common TCP ports on the local host. The resolved address may be IPv4 or IPv6. Compare the result with local socket listings; an open port does not prove a specific service version."
          }
        ]
      }
    ]
  },
  {
    "id": "shell-diagnostics",
    "title": "05 — Toolbox",
    "purpose": "Recognize common command-line mistakes and distinguish shell commands from protocol clients.",
    "commands": [],
    "sections": [
      {
        "id": "linux-commands",
        "title": "Linux Commands",
        "purpose": "Basic local shell operations.",
        "commands": [
          {
            "id": "shell-ls",
            "title": "List local files",
            "code": "ls",
            "description": "Lists files in the current shell directory. Use ls -l for details or ls -a to include hidden entries. A missing input file may simply be in a different directory."
          },
          {
            "id": "shell-cat",
            "title": "Read a local text file",
            "code": "cat <file>",
            "description": "Prints a readable file to standard output. Run in the shell, not at an FTP prompt; cat is not a standard FTP command."
          }
        ]
      },
      {
        "id": "file-transfers",
        "title": "File Transfers",
        "purpose": "Download ordinary files from trusted sources.",
        "commands": [
          {
            "id": "curl-download",
            "title": "Download an ordinary file from a trusted URL",
            "code": "curl -s -O <trusted-file-url>",
            "description": "-s suppresses progress and error messages; -O uses the remote filename. For diagnostics, -sS preserves error messages. Check that the download exists and contains the expected content."
          }
        ]
      },
      {
        "id": "troubleshooting",
        "title": "Troubleshooting",
        "purpose": "Recognize command errors and interrupt a foreground process.",
        "commands": [
          {
            "id": "shell-interrupt",
            "title": "Interrupt a foreground command",
            "code": "Ctrl+C",
            "description": "The terminal normally sends SIGINT to the foreground process. Useful for interrupting a hanging command; this is a keyboard shortcut, not a command to type."
          },
          {
            "id": "shell-error-notes",
            "title": "Recognize common command errors",
            "code": "command not found / No such file or directory / Failed to resolve hostname",
            "description": "Command not found: check installation and PATH. No such file or directory: check filename and current directory. Failed to resolve hostname: check hostname spelling or IP address syntax. Distinguish tool errors from authentication failures."
          }
        ]
      }
    ]
  }
];
