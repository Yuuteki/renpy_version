#ifndef ReleaseVersion
  #ifdef AlphaVersion
    #define ReleaseVersion AlphaVersion
  #else
    #define ReleaseVersion "1.0.0"
  #endif
#endif

#ifndef StageDir
  #define StageDir "..\..\build\visual_editor_full\" + ReleaseVersion
#endif

#ifndef OutputDir
  #define OutputDir StageDir + "\installer"
#endif

[Setup]
AppId=RenPyVisualEditor
AppName=Ren'Py Visual Editor
AppVersion={#ReleaseVersion}
AppPublisher=Ren'Py Visual Editor Fork
DefaultDirName={autopf}\RenPy Visual Editor\v{#ReleaseVersion}
DefaultGroupName=Ren'Py Visual Editor
UsePreviousAppDir=no
PrivilegesRequired=admin
PrivilegesRequiredOverridesAllowed=dialog
WizardStyle=modern
Compression=lzma2/max
SolidCompression=yes
OutputDir={#OutputDir}
OutputBaseFilename=renpy-visual-editor-v{#ReleaseVersion}-setup
ArchitecturesInstallIn64BitMode=x64compatible
DisableWelcomePage=no
UninstallDisplayIcon={app}\renpy.exe

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional icons:"; Flags: unchecked

[Files]
Source: "{#StageDir}\bundle\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Ren'Py Visual Editor"; Filename: "{app}\renpy.exe"
Name: "{group}\Uninstall Ren'Py Visual Editor"; Filename: "{uninstallexe}"
Name: "{autodesktop}\Ren'Py Visual Editor"; Filename: "{app}\renpy.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\renpy.exe"; Description: "Launch Ren'Py Visual Editor"; Flags: nowait postinstall skipifsilent

[Code]
function IsExistingInstallDir(const Dir: string): Boolean;
begin
  Result := FileExists(AddBackslash(Dir) + 'renpy.exe');
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;

  if CurPageID = wpSelectDir then
  begin
    if IsExistingInstallDir(WizardDirValue) then
    begin
      Result :=
        MsgBox(
          'The selected folder already contains a Ren''Py runtime.' + #13#10 + #13#10 +
          'Installing into a fresh directory is recommended to keep existing setups isolated.' + #13#10 +
          'Continue anyway and overwrite files in this directory?',
          mbConfirmation,
          MB_YESNO
        ) = IDYES;
    end;
  end;
end;
