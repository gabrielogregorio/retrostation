#!/bin/bash
cd bin || exit 1

# O Chromium exige que bin/chrome-sandbox seja root:root com modo 4755, e o
# exFAT do pendrive não guarda dono nem bit setuid - então essa exigência é
# impossível de satisfazer aqui. Como o Ubuntu 24.04 também restringe user
# namespaces sem privilégio (kernel.apparmor_restrict_unprivileged_userns=1),
# não sobra sandbox para o Chromium usar e ele aborta.
# O conteúdo carregado é local, então seguimos sem o sandbox dele.
./retrostation --no-sandbox "$@"
