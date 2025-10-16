<?php
require_once 'BaseModel.php';

class SipmonModulesModel extends BaseModel
{
    protected string $table = 'modules_informations';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
