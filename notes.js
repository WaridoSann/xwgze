const resources = {
  nmap: { name: "Nmap Reference Guide", url: "https://nmap.org/book/man.html" },
  httpBasic: {"name":"RFC 7617 — HTTP Basic authentication","url":"https://www.rfc-editor.org/info/rfc7617/"},
  ftpProtocol: {"name":"RFC 959 — File Transfer Protocol","url":"https://www.rfc-editor.org/info/rfc959/"},
  ssManual: {"name":"ss(8) — Linux socket statistics","url":"https://man7.org/linux/man-pages/man8/ss.8.html"},
  netstatManual: {"name":"netstat(8) — Linux network statistics","url":"https://man7.org/linux/man-pages/man8/netstat.8.html"},
  sshManual: {"name":"OpenSSH client manual","url":"https://man.openbsd.org/ssh"},
  authDefense: {"name":"OWASP Authentication Cheat Sheet","url":"https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html"},
};

const stages = [
  {
    id: "reconnaissance",
    title: "Reconnaissance",
    purpose: "Discover exposed ports and identify the services behind them.",
    when: "Start with an authorized host. Discover its ports, then identify the services on the ports you found.",
    references: ["nmap"],
    commands: [
      {
        id: "tcp-complet", title: "Discover all TCP ports", code: "nmap -p- -T4 --min-rate=2000 <local IP address>",
        description: "Checks all TCP ports with faster timings and a requested minimum of 2,000 packets per second.",
      },
      {
        id: "nmap-services", title: "Identify services and versions", code: "nmap -sC -sV -p <port list> <local IP address>",
        description: "Runs the default NSE scripts and version probes against the comma-separated ports you found.",
      },
      {
        id: "nmap-version-all", title: "Investigate an unidentified service", code: "nmap -sV --version-all -p <port> <local IP address>",
        when: "Use when the first scan leaves a service unidentified.",
        description: "Tries all version-detection probes on the selected port.",
      },
      {
        id: "workflow-udp", title: "Check the 20 most common UDP ports", code: "sudo nmap -sU --top-ports 20 <local IP address>",
        when: "Use when the host is expected to expose UDP services.",
        description: "Checks the 20 UDP ports ranked most common by Nmap.",
      },
    ],
    sections: [
      {
        id: "nmap-advanced", title: "Advanced Nmap checks", purpose: "Adapt the scan to host discovery and OS identification.",
        commands: [
          {
            id: "nmap-os", title: "Estimate the operating system", code: "sudo nmap -O --osscan-guess <local IP address>",
            when: "Use when you need to compare a network fingerprint with the host inventory.",
            description: "Reports likely OS matches.",
          },
          {
            id: "nmap-no-discovery", title: "Scan a known host that does not answer discovery", code: "nmap -Pn -n -sC -sV <local IP address>",
            when: "Use when you have confirmed the test host is online.",
            description: "Skips host discovery and DNS resolution, then runs default scripts and version checks.",
          },
        ],
      },
    ],
  },
  {
    "id": "login-authentication",
    "title": "Login authentication — CPTS revision",
    "purpose": "Recognize authentication mechanisms, audit signals and limitations of password testing tools.",
    "when": "Use only in isolated training labs or an explicitly approved authentication audit. Use synthetic accounts and respect lockout and request limits.",
    "references": [
      "httpBasic",
      "authDefense"
    ],
    "commands": [
      {
        "id": "hydra-help",
        "title": "Hydra — built-in help",
        "code": "hydra -h",
        "description": "Displays installed-version help. Hydra is a protocol-aware password-audit tool; its configuration distinguishes account inputs, password inputs, service selection, port and stopping behavior. Review authorization and test constraints before any use."
      },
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
      },
      {
        "id": "auth-result-validation",
        "title": "Authentication results and false positives",
        "code": "401 / 403 / 429 / 5xx",
        "description": "401 indicates missing or invalid authentication; 403 means access is refused; 429 indicates rate limiting; 5xx indicates a server error. A 200 or redirect alone does not establish a successful login. Generic errors, redirects, expired sessions and lockouts can make automated results unreliable. Confirm findings using a known test account, server logs and authorized application checks."
      }
    ],
    "sections": [
      {
        "id": "medusa-overview",
        "title": "Medusa",
        "purpose": "Recognize module-based password auditing and concurrency risks.",
        "commands": [
          {
            "id": "medusa-help",
            "title": "Medusa — built-in help",
            "code": "medusa -h",
            "description": "Displays installed-version help. Medusa is a modular parallel login-audit tool. SSH, FTP and HTTP modules correspond to different authentication protocols. Configuration includes service selection, account inputs and concurrency; simultaneous attempts can trigger account lockouts and overload services."
          },
          {
            "id": "hydra-medusa-compare",
            "title": "Hydra vs Medusa",
            "code": "Hydra / Medusa",
            "description": "Both are network authentication audit tools. Hydra has broad protocol coverage and dedicated web form support; Medusa uses a modular concurrent architecture. Supported features vary by version. Neither tool can guarantee that reported credentials are valid without independent verification."
          }
        ]
      }
    ]
  },
  {
    "id": "local-listening-services",
    "title": "Local network and system enumeration",
    "purpose": "Inspect listening sockets and service exposure on your own Linux host.",
    "when": "Use during local administration, hardening and authorized lab troubleshooting.",
    "references": [
      "ssManual",
      "netstatManual"
    ],
    "commands": [
      {
        "id": "local-netstat-listen",
        "title": "Inspect listening TCP services (legacy)",
        "code": "netstat -tulpn | grep LISTEN",
        "description": "-t TCP, -u UDP, -l listening sockets, -p PID/program, -n numeric addresses and ports. The pipe sends output to grep, which keeps LISTEN lines. This filter normally excludes UDP sockets; use ss for a complete local overview. Process details may require elevated privileges."
      },
      {
        "id": "local-ss-listen",
        "title": "List local TCP and UDP sockets",
        "code": "ss -tuln",
        "description": "-t TCP, -u UDP, -l listening/unconnected sockets, -n numeric output. A modern alternative to netstat; TCP listeners appear as LISTEN, while UDP often appears as UNCONN."
      },
      {
        "id": "local-ss-processes",
        "title": "Identify processes behind local listeners",
        "code": "sudo ss -tulnp",
        "description": "sudo runs the command with elevated privileges; -p adds process information. Use on your own host to identify the services responsible for listening sockets."
      },
      {
        "id": "listen-addresses",
        "title": "Interpret listening addresses",
        "code": "127.0.0.1 / ::1 / 0.0.0.0 / [::]",
        "description": "127.0.0.1 and ::1 are IPv4 and IPv6 loopback addresses. 0.0.0.0 listens on all IPv4 interfaces; [::] is the IPv6 wildcard and may also accept IPv4 depending on socket configuration. A specific address binds to that interface address. Firewall, NAT and WSL networking can affect actual reachability."
      }
    ]
  },
  {
    "id": "ssh-ftp-clients",
    "title": "SSH and FTP clients",
    "purpose": "Connect with authorized credentials and interpret common protocol responses.",
    "when": "Use your own servers or designated training services. Prefer encrypted SSH/SFTP for sensitive transfers.",
    "references": [
      "sshManual",
      "ftpProtocol"
    ],
    "commands": [
      {
        "id": "ssh-client",
        "title": "Connect to an authorized SSH service",
        "code": "ssh <user>@<host>",
        "description": "<user> is an account you are authorized to use; <host> is your server hostname or IP address. SSH normally uses TCP port 22; -p selects a non-default port. Verify the server host key before accepting it."
      },
      {
        "id": "ftp-client",
        "title": "Open an authorized FTP session",
        "code": "ftp <host>",
        "description": "Connect to your FTP server with approved credentials. FTP control normally uses TCP port 21. Traditional FTP does not encrypt credentials or file contents; prefer SFTP or FTPS when appropriate."
      }
    ],
    "sections": [
      {
        "id": "ftp-client-commands",
        "title": "Interactive FTP commands",
        "purpose": "Navigate local and remote directories and retrieve approved files.",
        "commands": [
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
            "code": "220 / 230 / 331 / 150 / 226 / 530 / 550",
            "description": "220 service ready; 230 logged in; 331 username accepted, password required; 150 transfer starting; 226 transfer completed; 530 not logged in; 550 requested file unavailable or access denied. Reply classes: 1xx preliminary, 2xx success, 3xx intermediate, 4xx temporary failure, 5xx permanent failure."
          }
        ]
      }
    ]
  },
];
