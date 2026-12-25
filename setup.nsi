Unicode true
!include MUI2.nsh
Name "Тихий календарь"
OutFile "dist/Quiet-Calendar-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\QuietCalendar"
SetCompressor /SOLID lzma
!define MUI_ICON "app.ico"
!define MUI_UNICON "app.ico"
!define U "Software\Microsoft\Windows\CurrentVersion\Uninstall\QuietCalendar"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\QuietCalendar.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"
Section
 nsExec::Exec 'taskkill /F /IM QuietCalendar.exe'
 Sleep 800
 SetOutPath "$INSTDIR"
 File /r "dist/win-unpacked/*.*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\Тихий календарь.lnk" "$INSTDIR\QuietCalendar.exe"
 CreateShortcut "$DESKTOP\Тихий календарь (программа).lnk" "$INSTDIR\QuietCalendar.exe"
 WriteRegStr HKCU "${U}" "DisplayName" "Тихий календарь"
 WriteRegStr HKCU "${U}" "DisplayVersion" "1.1.1"
 WriteRegStr HKCU "${U}" "DisplayIcon" "$INSTDIR\QuietCalendar.exe"
 WriteRegStr HKCU "${U}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section Uninstall
 nsExec::Exec 'taskkill /F /IM QuietCalendar.exe'
 Sleep 800
 Delete "$SMPROGRAMS\Тихий календарь.lnk"
 Delete "$DESKTOP\Тихий календарь (программа).lnk"
 DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "ua.fofa.quietcalendar"
 DeleteRegKey HKCU "${U}"
 RMDir /r "$LOCALAPPDATA\Programs\QuietCalendar"
SectionEnd
